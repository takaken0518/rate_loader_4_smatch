import { Hono } from "hono";
import { handle } from "hono/vercel";
import { isValidUserId, normalizeHexColor } from "@/lib/smatch";
import type { PlayerStats, RateMode, SmatchUserApiResponse } from "@/types/smatch";

const app = new Hono().basePath("/api");

const CACHE_TTL_MS = 55_000;
const NEGATIVE_CACHE_TTL_MS = 60_000;
const MAX_CACHE_ENTRIES = 2000;
const MAX_IN_FLIGHT_REQUESTS = 100;
const UPSTREAM_TIMEOUT_MS = 5_000;
const MAX_UPSTREAM_BODY_BYTES = 262_144;

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 120;
const MAX_RATE_LIMIT_ENTRIES = 5000;

const SMATCH_ORIGIN = "https://smatch-jp.com";

type CacheEntry =
  | {
      kind: "ok";
      data: SmatchUserApiResponse;
      expiresAt: number;
    }
  | {
      kind: "not_found";
      expiresAt: number;
    };

interface UpstreamResult {
  status: 200 | 404 | 502 | 503 | 504;
  data?: SmatchUserApiResponse;
  error?: string;
}

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const userCache = new Map<string, CacheEntry>();
const inFlightRequests = new Map<string, Promise<UpstreamResult>>();
const rateLimitMap = new Map<string, RateLimitEntry>();

function buildUserAgent(): string {
  const appUrl = process.env.APP_URL?.trim();
  if (appUrl && appUrl.startsWith("https://")) {
    return `SmatchOBSOverlay/1.0 (+${appUrl})`;
  }
  return "SmatchOBSOverlay/1.0";
}

function getClientIp(headers: { get: (name: string) => string | null }): string {
  const xff = headers.get("x-forwarded-for");
  if (xff) {
    const first = xff.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "local";
}

function checkRateLimit(ip: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const existing = rateLimitMap.get(ip);

  if (!existing || now >= existing.resetAt) {
    if (!existing && rateLimitMap.size >= MAX_RATE_LIMIT_ENTRIES) {
      for (const [key, entry] of rateLimitMap) {
        if (now >= entry.resetAt) {
          rateLimitMap.delete(key);
        }
      }
      if (rateLimitMap.size >= MAX_RATE_LIMIT_ENTRIES) {
        const oldestKey = rateLimitMap.keys().next().value;
        if (oldestKey) rateLimitMap.delete(oldestKey);
      }
    }
    rateLimitMap.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return { allowed: true, retryAfterSec: 0 };
  }

  existing.count += 1;
  if (existing.count > RATE_LIMIT_MAX_REQUESTS) {
    const retryAfterSec = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
    return { allowed: false, retryAfterSec };
  }

  return { allowed: true, retryAfterSec: 0 };
}

function getCachedUser(id: string): CacheEntry | null {
  const entry = userCache.get(id);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    userCache.delete(id);
    return null;
  }
  return entry;
}

function setCachedUser(id: string, entry: CacheEntry): void {
  const now = Date.now();
  if (userCache.size >= MAX_CACHE_ENTRIES) {
    for (const [key, item] of userCache) {
      if (now > item.expiresAt) {
        userCache.delete(key);
      }
    }
    if (userCache.size >= MAX_CACHE_ENTRIES) {
      const oldestKey = userCache.keys().next().value;
      if (oldestKey) userCache.delete(oldestKey);
    }
  }
  userCache.set(id, entry);
}

async function fetchWithSafeRedirect(url: string, userAgent: string): Promise<Response> {
  const init: RequestInit = {
    headers: {
      Accept: "application/json",
      "User-Agent": userAgent,
    },
    cache: "no-store",
    signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    redirect: "manual",
  };

  const res = await fetch(url, init);
  if (res.status >= 300 && res.status < 400) {
    const location = res.headers.get("location");
    if (!location) {
      throw new Error("DISALLOWED_REDIRECT");
    }
    const resolved = new URL(location, SMATCH_ORIGIN);
    if (
      resolved.origin !== SMATCH_ORIGIN ||
      !resolved.pathname.startsWith("/api/users/")
    ) {
      throw new Error("DISALLOWED_REDIRECT");
    }
    return fetch(resolved.toString(), {
      ...init,
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
      redirect: "error",
    });
  }

  return res;
}

async function fetchSmatchUser(id: string): Promise<UpstreamResult> {
  const cached = getCachedUser(id);
  if (cached) {
    if (cached.kind === "not_found") {
      return {
        status: 404,
        error: `ユーザーID ${id} は見つかりませんでした。`,
      };
    }
    return { status: 200, data: cached.data };
  }

  const existing = inFlightRequests.get(id);
  if (existing) {
    return existing;
  }

  if (inFlightRequests.size >= MAX_IN_FLIGHT_REQUESTS) {
    return {
      status: 503,
      error: "現在アクセスが集中しています。少し時間を置いてから再度お試しください。",
    };
  }

  const promise = (async (): Promise<UpstreamResult> => {
    try {
      const res = await fetchWithSafeRedirect(
        `${SMATCH_ORIGIN}/api/users/${id}`,
        buildUserAgent()
      );

      if (res.status === 404) {
        setCachedUser(id, {
          kind: "not_found",
          expiresAt: Date.now() + NEGATIVE_CACHE_TTL_MS,
        });
        return {
          status: 404,
          error: `ユーザーID ${id} は見つかりませんでした。`,
        };
      }

      if (!res.ok) {
        return {
          status: 502,
          error: `スマッチAPIからエラーが返されました (HTTP ${res.status})`,
        };
      }

      const contentType = res.headers.get("content-type") ?? "";
      if (!contentType.toLowerCase().includes("application/json")) {
        return {
          status: 502,
          error: "上流サーバーから不正なレスポンス形式が返されました。",
        };
      }

      const contentLengthHeader = res.headers.get("content-length");
      if (contentLengthHeader) {
        const declaredLength = Number(contentLengthHeader);
        if (Number.isFinite(declaredLength) && declaredLength > MAX_UPSTREAM_BODY_BYTES) {
          return {
            status: 502,
            error: "上流サーバーのレスポンスサイズが上限を超えています。",
          };
        }
      }

      const bodyText = await res.text();
      if (Buffer.byteLength(bodyText, "utf8") > MAX_UPSTREAM_BODY_BYTES) {
        return {
          status: 502,
          error: "上流サーバーのレスポンスサイズが上限を超えています。",
        };
      }

      let raw: SmatchUserApiResponse;
      try {
        raw = JSON.parse(bodyText) as SmatchUserApiResponse;
      } catch {
        return {
          status: 502,
          error: "ユーザーデータの解析に失敗しました。",
        };
      }

      if (!raw || typeof raw !== "object" || !raw.user || typeof raw.user !== "object") {
        return {
          status: 502,
          error: "ユーザーデータの形式が不正です。",
        };
      }

      setCachedUser(id, {
        kind: "ok",
        data: raw,
        expiresAt: Date.now() + CACHE_TTL_MS,
      });
      return { status: 200, data: raw };
    } catch (err) {
      if (
        err instanceof Error &&
        (err.name === "TimeoutError" || err.name === "AbortError")
      ) {
        return {
          status: 504,
          error: "スマッチ公式サーバーからの応答がタイムアウトしました。",
        };
      }
      console.error("Failed to fetch Smatch user:", err);
      return {
        status: 502,
        error: "スマッチ公式サーバーへの接続に失敗しました。",
      };
    } finally {
      inFlightRequests.delete(id);
    }
  })();

  inFlightRequests.set(id, promise);
  return promise;
}

function toFiniteNumber(value: unknown, fallback: number): number {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }
  return fallback;
}

function toNullableFiniteInt(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) {
    return Math.trunc(value);
  }
  return null;
}

app.use("/smatch/*", async (c, next) => {
  const ip = getClientIp(c.req.raw.headers);
  const result = checkRateLimit(ip);
  if (!result.allowed) {
    c.header("Retry-After", String(result.retryAfterSec));
    return c.json(
      { error: "リクエスト回数が上限に達しました。しばらくしてからお試しください。" },
      429
    );
  }
  await next();
});

app.get("/health", (c) => {
  return c.json({ ok: true, timestamp: Date.now() });
});

app.get("/smatch/user/:id", async (c) => {
  const id = c.req.param("id")?.trim();
  if (!id || !isValidUserId(id)) {
    return c.json(
      { error: "ユーザーIDは先頭0を含まない1〜10桁の半角数字で指定してください。" },
      400
    );
  }

  const modeParam = c.req.query("mode");
  const mode: RateMode = modeParam === "tokuoma" ? "tokuoma" : "1on1";

  const result = await fetchSmatchUser(id);
  if (result.status !== 200 || !result.data) {
    if (result.status === 503) {
      c.header("Retry-After", "5");
    } else if (result.status === 404) {
      c.header("Cache-Control", "public, max-age=15, s-maxage=30");
    }
    return c.json(
      { error: result.error ?? "データ取得エラー" },
      result.status as 404 | 502 | 503 | 504
    );
  }

  const raw = result.data;
  const targetRating = mode === "tokuoma" ? raw.tokuoma : raw.rating;
  const wins = Math.max(0, Math.trunc(toFiniteNumber(targetRating?.wins, 0)));
  const losses = Math.max(0, Math.trunc(toFiniteNumber(targetRating?.losses, 0)));
  const totalGames = wins + losses;
  const winRate =
    totalGames > 0 ? Math.round((wins / totalGames) * 1000) / 10 : 0;
  const currentRate = Math.max(0, Math.round(toFiniteNumber(targetRating?.rate, 1500)));
  const maxRate = Math.max(
    0,
    Math.round(toFiniteNumber(targetRating?.max_rate, currentRate))
  );

  const safeName =
    typeof raw.user.name === "string" && raw.user.name.trim()
      ? raw.user.name.trim().slice(0, 64)
      : "Unknown";
  const safeMainFighter =
    typeof raw.user.main_fighter === "string"
      ? raw.user.main_fighter.slice(0, 64)
      : null;
  const safeAvatarColor =
    (typeof raw.user.avatar_color === "string"
      ? normalizeHexColor(raw.user.avatar_color)
      : null) ?? "#3b82f6";
  const safeSeasonName =
    typeof raw.season?.name === "string" ? raw.season.name.slice(0, 64) : "";
  const safeTitle =
    typeof targetRating?.title === "string" && targetRating.title.trim()
      ? targetRating.title.trim().slice(0, 32)
      : "bronze";
  const rawUserId =
    typeof raw.user.id === "number" && Number.isFinite(raw.user.id)
      ? String(Math.trunc(raw.user.id))
      : id;

  const stats: PlayerStats = {
    userId: isValidUserId(rawUserId) ? rawUserId : id,
    name: safeName,
    mainFighter: safeMainFighter,
    avatarColor: safeAvatarColor,
    seasonName: safeSeasonName,
    mode,
    rate: currentRate,
    maxRate,
    wins,
    losses,
    winRate,
    streak: Math.max(0, Math.trunc(toFiniteNumber(targetRating?.streak, 0))),
    rank: toNullableFiniteInt(targetRating?.rank),
    rankTotal: toNullableFiniteInt(targetRating?.rank_total),
    dayDiff: Math.round(toFiniteNumber(targetRating?.day_diff, 0)),
    title: safeTitle,
    hasData: targetRating !== null && targetRating !== undefined,
    fetchedAt: Date.now(),
  };

  c.header(
    "Cache-Control",
    "public, max-age=30, s-maxage=55, stale-while-revalidate=30"
  );
  return c.json(stats);
});

export const GET = handle(app);
