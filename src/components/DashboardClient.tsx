"use client";

import React, { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  ExternalLink,
  HelpCircle,
  Monitor,
  Palette,
  Play,
  Plus,
  RefreshCw,
  RotateCcw,
  Settings2,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Tv,
  Type,
  UserSearch,
  X,
} from "lucide-react";
import {
  DEFAULT_OVERLAY_CONFIG,
  SAMPLE_PLAYER_STATS,
  extractUserId,
  getRecommendedObsSize,
  normalizeHexColor,
  serializeOverlayConfig,
} from "@/lib/smatch";
import { FONT_FAMILY_OPTIONS, THEME_OPTIONS } from "@/lib/overlay-theme";
import { AFFILIATE_DISCLOSURE } from "@/config/affiliates";
import { AffiliateBanner } from "@/components/AffiliateBanner";
import { OverlayView } from "@/components/OverlayView";
import type {
  DiffMode,
  OverlayConfig,
  OverlayFontSize,
  OverlayLayout,
  PlayerStats,
  RateMode,
} from "@/types/smatch";

const LAYOUT_OPTIONS: { value: OverlayLayout; label: string; desc: string }[] = [
  { value: "horizontal", label: "横長バー", desc: "画面上下の空きスペース向け" },
  { value: "card", label: "カード型", desc: "画面の隅に置くパネル向け" },
  { value: "compact", label: "コンパクト", desc: "1行の省スペース表示" },
];

const COLOR_PRESETS = [
  "#3b82f6", // Blue
  "#ef4444", // Red
  "#10b981", // Emerald
  "#f59e0b", // Amber
  "#a855f7", // Purple
  "#ec4899", // Pink
  "#06b6d4", // Cyan
  "#f472b6", // Kawaii Pink
  "#c084fc", // Pastel Lavender
  "#38bdf8", // Sky
  "#ffffff", // White
];

const CUSTOM_COLORS_KEY = "smatch_overlay_custom_colors_v1";
const MAX_CUSTOM_COLORS = 24;
const EMPTY_CUSTOM_COLORS: string[] = [];
const customColorListeners = new Set<() => void>();
let cachedRawCustomColors: string | null = null;
let cachedParsedCustomColors: string[] = EMPTY_CUSTOM_COLORS;

function parseCustomColorsJson(raw: string | null): string[] {
  if (!raw) return EMPTY_CUSTOM_COLORS;
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return EMPTY_CUSTOM_COLORS;
    const unique: string[] = [];
    for (const item of parsed) {
      if (typeof item !== "string") continue;
      const norm = normalizeHexColor(item);
      if (norm && !unique.includes(norm)) {
        unique.push(norm);
      }
      if (unique.length >= MAX_CUSTOM_COLORS) break;
    }
    return unique;
  } catch {
    return EMPTY_CUSTOM_COLORS;
  }
}

function getCustomColorsSnapshot(): string[] {
  if (typeof window === "undefined") return EMPTY_CUSTOM_COLORS;
  try {
    const raw = window.localStorage.getItem(CUSTOM_COLORS_KEY);
    if (raw === cachedRawCustomColors) {
      return cachedParsedCustomColors;
    }
    cachedRawCustomColors = raw;
    cachedParsedCustomColors = parseCustomColorsJson(raw);
    return cachedParsedCustomColors;
  } catch {
    return EMPTY_CUSTOM_COLORS;
  }
}

function getCustomColorsServerSnapshot(): string[] {
  return EMPTY_CUSTOM_COLORS;
}

function subscribeCustomColors(callback: () => void): () => void {
  customColorListeners.add(callback);
  const onStorage = (e: StorageEvent) => {
    if (e.key === CUSTOM_COLORS_KEY) {
      callback();
    }
  };
  if (typeof window !== "undefined") {
    window.addEventListener("storage", onStorage);
  }
  return () => {
    customColorListeners.delete(callback);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", onStorage);
    }
  };
}

function writeCustomColors(colors: string[]): void {
  if (typeof window === "undefined") return;
  const serialized = JSON.stringify(colors.slice(0, MAX_CUSTOM_COLORS));
  try {
    window.localStorage.setItem(CUSTOM_COLORS_KEY, serialized);
    cachedRawCustomColors = serialized;
    cachedParsedCustomColors = colors.slice(0, MAX_CUSTOM_COLORS);
  } catch {
    // Ignore storage errors
  }
  for (const listener of customColorListeners) {
    listener();
  }
}

export function DashboardClient() {
  const [config, setConfig] = useState<OverlayConfig>(DEFAULT_OVERLAY_CONFIG);
  const [hexInput, setHexInput] = useState<string>(
    DEFAULT_OVERLAY_CONFIG.accentColor
  );
  const customColors = useSyncExternalStore(
    subscribeCustomColors,
    getCustomColorsSnapshot,
    getCustomColorsServerSnapshot
  );
  const [urlInput, setUrlInput] = useState<string>("");
  const [inputError, setInputError] = useState<string | null>(null);

  const [fetchedStats, setFetchedStats] = useState<PlayerStats | null>(null);
  const [previewStats, setPreviewStats] = useState<PlayerStats | null>(
    SAMPLE_PLAYER_STATS
  );
  const [sessionStartRate, setSessionStartRate] = useState<number | null>(
    SAMPLE_PLAYER_STATS.rate
  );
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const [previewBg, setPreviewBg] = useState<"checker" | "game">("checker");
  const [copied, setCopied] = useState<boolean>(false);
  const [reloadNonce, setReloadNonce] = useState<number>(0);
  const [isHelpOpen, setIsHelpOpen] = useState<boolean>(false);
  const previewSectionRef = useRef<HTMLElement | null>(null);
  const [isPreviewOutOfView, setIsPreviewOutOfView] = useState<boolean>(false);
  const [isMobilePreviewCollapsed, setIsMobilePreviewCollapsed] =
    useState<boolean>(false);

  useEffect(() => {
    const target = previewSectionRef.current;
    if (!target || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        const scrolledPastTop =
          !entry.isIntersecting && entry.boundingClientRect.bottom <= 84;
        setIsPreviewOutOfView(scrolledPastTop);
      },
      {
        rootMargin: "-76px 0px 0px 0px",
        threshold: 0.05,
      }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isHelpOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsHelpOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isHelpOpen]);

  const origin = useSyncExternalStore(
    () => () => { },
    () => window.location.origin,
    () => ""
  );

  useEffect(() => {
    if (!config.userId) {
      return;
    }

    let active = true;
    const run = async () => {
      try {
        const res = await fetch(
          `/api/smatch/user/${encodeURIComponent(config.userId)}?mode=${config.mode}`,
          { cache: "no-store" }
        );
        const data = await res.json();
        if (!active) return;
        if (!res.ok) {
          setFetchError(data?.error ?? "ユーザー情報の取得に失敗しました。");
          return;
        }
        const stats = data as PlayerStats;
        setFetchedStats(stats);
        setPreviewStats(stats);
        setSessionStartRate(stats.rate);
        setFetchError(null);
      } catch {
        if (active) {
          setFetchError("通信エラーが発生しました。");
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };
    void run();
    return () => {
      active = false;
    };
  }, [config.userId, config.mode, reloadNonce]);

  const handleApplyUser = (e: React.FormEvent) => {
    e.preventDefault();
    const id = extractUserId(urlInput);
    if (!id) {
      setInputError(
        "有効なスマッチのユーザーURL（例: https://smatch-jp.com/user/1234/）または数字IDを入力してください。"
      );
      return;
    }
    setInputError(null);
    setFetchError(null);
    setIsLoading(true);
    setConfig((prev) => ({ ...prev, userId: id }));
    setReloadNonce((n) => n + 1);
  };

  const handleClearUser = () => {
    setUrlInput("");
    setInputError(null);
    setFetchError(null);
    setIsLoading(false);
    setFetchedStats(null);
    setPreviewStats({ ...SAMPLE_PLAYER_STATS, mode: config.mode });
    setSessionStartRate(SAMPLE_PLAYER_STATS.rate);
    setConfig((prev) => ({ ...prev, userId: "" }));
  };

  const simulateMatch = (delta: number) => {
    setPreviewStats((prev) => {
      if (!prev) return prev;
      const nextRate = Math.max(0, prev.rate + delta);
      const nextWins = delta > 0 ? prev.wins + 1 : prev.wins;
      const nextLosses = delta < 0 ? prev.losses + 1 : prev.losses;
      const total = nextWins + nextLosses;
      const nextWinRate =
        total > 0 ? Math.round((nextWins / total) * 1000) / 10 : 0;
      return {
        ...prev,
        rate: nextRate,
        maxRate: Math.max(prev.maxRate, nextRate),
        wins: nextWins,
        losses: nextLosses,
        winRate: nextWinRate,
        streak: delta > 0 ? prev.streak + 1 : 0,
        dayDiff: prev.dayDiff + delta,
      };
    });
  };

  const resetPreview = () => {
    const base = fetchedStats ?? { ...SAMPLE_PLAYER_STATS, mode: config.mode };
    setPreviewStats(base);
    setSessionStartRate(base.rate);
  };

  const hasValidUser = Boolean(config.userId);
  const overlayPath = useMemo(
    () => (hasValidUser ? `/overlay?${serializeOverlayConfig(config)}` : ""),
    [config, hasValidUser]
  );

  const fullOverlayUrl = hasValidUser
    ? origin
      ? `${origin}${overlayPath}`
      : overlayPath
    : "";
  const obsSize = getRecommendedObsSize(config.layout);

  const handleCopy = async () => {
    if (!hasValidUser || !fullOverlayUrl) return;
    try {
      await navigator.clipboard.writeText(fullOverlayUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback ignored
    }
  };

  const updateToggle = (key: keyof OverlayConfig, value: boolean) => {
    setConfig((prev) => ({ ...prev, [key]: value }));
  };

  const applyAccentColor = (hex: string) => {
    const normalized = normalizeHexColor(hex);
    if (!normalized) return;
    setHexInput(normalized);
    setConfig((prev) => ({ ...prev, accentColor: normalized }));
  };

  const handleHexInputChange = (raw: string) => {
    setHexInput(raw);
    const normalized = normalizeHexColor(raw);
    if (normalized) {
      setConfig((prev) => ({ ...prev, accentColor: normalized }));
    }
  };

  const handleHexInputBlur = () => {
    const normalized = normalizeHexColor(hexInput);
    if (normalized) {
      setHexInput(normalized);
      setConfig((prev) => ({ ...prev, accentColor: normalized }));
    } else {
      setHexInput(config.accentColor);
    }
  };

  const normalizedCurrentColor =
    normalizeHexColor(hexInput) ?? config.accentColor;
  const isCurrentColorSaved = customColors.includes(normalizedCurrentColor);
  const canAddCustomColor =
    !isCurrentColorSaved && customColors.length < MAX_CUSTOM_COLORS;

  const handleAddCustomColor = () => {
    const colorToAdd = normalizeHexColor(hexInput) ?? config.accentColor;
    if (customColors.includes(colorToAdd)) return;
    if (customColors.length >= MAX_CUSTOM_COLORS) return;
    applyAccentColor(colorToAdd);
    writeCustomColors([...customColors, colorToAdd]);
  };

  const handleRemoveCustomColor = (target: string) => {
    writeCustomColors(customColors.filter((c) => c !== target));
  };

  return (
      <div className="min-h-screen overflow-x-clip bg-slate-950 pt-[72px] text-slate-100 sm:pt-[76px]">
        {/* Top Header */}
            <header className="fixed inset-x-0 top-0 z-40 h-[72px] border-b border-slate-800/80 bg-slate-900/80 backdrop-blur-md sm:h-[76px]">
              <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
                <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 shadow-lg shadow-blue-500/20 sm:h-10 sm:w-10">
                    <Tv className="h-5 w-5 text-white" />
                  </div>
                  <div className="min-w-0">
                    <h1 className="truncate text-base font-extrabold tracking-tight text-white sm:text-xl">
                      Smatch OBS Rate Overlay
                    </h1>
                    <p className="truncate text-[11px] text-slate-400 sm:text-xs">
                      スマッチの現在レート・最高レート・対戦成績をOBSへ自動反映
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    disabled={!hasValidUser}
                    onClick={handleCopy}
                    title={
                      hasValidUser
                        ? "OBS用オーバーレイURLをコピー"
                        : "ユーザーURLまたはIDを読み込むとコピーできます"
                    }
                    aria-label="OBS用オーバーレイURLをコピー"
                    className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-500 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 sm:px-3"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5 shrink-0" />
                        コピー完了
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5 shrink-0" />
                        <span className="sm:hidden">URLコピー</span>
                        <span className="hidden sm:inline">OBS用URLコピー</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsHelpOpen(true)}
                    className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-blue-500/40 bg-blue-500/15 px-2.5 py-1.5 text-xs font-bold text-blue-200 transition hover:bg-blue-500/25 active:scale-[0.98] sm:px-3"
                  >
                    <HelpCircle className="h-4 w-4 text-blue-400" />
                    使い方
                  </button>
                  <a
                    href="https://smatch-jp.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hidden items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:bg-slate-700 md:inline-flex"
                  >
                    スマッチ公式サイト
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </header>

            {/* Fixed Compact Preview Dock for 1-column viewports (< lg) */}
            {isPreviewOutOfView && (
              <div className="fixed inset-x-0 top-[72px] z-30 border-b border-slate-700/80 bg-slate-900/95 shadow-2xl shadow-black/50 backdrop-blur-md sm:top-[76px] lg:hidden">
                <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3.5 py-2 sm:px-6">
                  <div className="flex min-w-0 items-center gap-1.5">
                    <Monitor className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                    <span className="truncate text-xs font-bold text-white">
                      リアルタイムプレビュー
                    </span>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    {!isMobilePreviewCollapsed && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            setPreviewBg((prev) =>
                              prev === "checker" ? "game" : "checker"
                            )
                          }
                          className="whitespace-nowrap rounded-md border border-slate-700 bg-slate-800 px-2 py-1 text-[11px] font-medium text-slate-300 transition hover:bg-slate-700 hover:text-white"
                        >
                          {previewBg === "checker" ? "配信風" : "透過"}
                        </button>
                        <button
                          type="button"
                          disabled={!previewStats}
                          onClick={() => simulateMatch(16)}
                          className="whitespace-nowrap rounded-md border border-emerald-500/30 bg-emerald-600/20 px-2 py-1 text-[11px] font-bold text-emerald-300 transition hover:bg-emerald-600/30 disabled:opacity-40"
                        >
                          +16
                        </button>
                        <button
                          type="button"
                          disabled={!previewStats}
                          onClick={() => simulateMatch(-15)}
                          className="whitespace-nowrap rounded-md border border-rose-500/30 bg-rose-600/20 px-2 py-1 text-[11px] font-bold text-rose-300 transition hover:bg-rose-600/30 disabled:opacity-40"
                        >
                          -15
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        setIsMobilePreviewCollapsed((prev) => !prev)
                      }
                      aria-expanded={!isMobilePreviewCollapsed}
                      className="inline-flex items-center gap-1 whitespace-nowrap rounded-md border border-slate-700 bg-slate-800 px-2 py-1 text-[11px] font-medium text-slate-200 transition hover:bg-slate-700"
                    >
                      {isMobilePreviewCollapsed ? (
                        <>
                          <ChevronDown className="h-3.5 w-3.5" />
                          表示
                        </>
                      ) : (
                        <>
                          <ChevronUp className="h-3.5 w-3.5" />
                          隠す
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {!isMobilePreviewCollapsed && (
                  <div className="mx-auto max-w-7xl px-3.5 pb-2.5 sm:px-6">
                    <div
                      className={`relative overflow-hidden rounded-xl border border-slate-800 transition ${previewBg === "checker"
                          ? "checkerboard-bg"
                          : "bg-gradient-to-br from-indigo-950 via-slate-900 to-rose-950"
                        }`}
                    >
                      {previewBg === "game" && (
                        <div className="pointer-events-none absolute inset-0 flex items-center justify-center px-4 opacity-15 select-none">
                          <span className="text-center text-lg font-black tracking-widest text-white uppercase sm:text-2xl">
                            STREAMING GAMEPLAY
                          </span>
                        </div>
                      )}
                      <div className="relative z-10 flex max-h-[190px] w-full overflow-auto p-2.5 sm:max-h-[210px] sm:p-3">
                        <div
                          className={
                            config.layout === "card"
                              ? "m-auto w-full max-w-[360px]"
                              : "m-auto w-max"
                          }
                        >
                          <OverlayView
                            stats={previewStats}
                            config={config}
                            sessionStartRate={sessionStartRate}
                            error={fetchError}
                            isLoading={isLoading}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            <main className="mx-auto max-w-7xl px-3.5 py-4 sm:px-6 sm:py-6 lg:px-8">
              <div className="grid grid-cols-1 gap-5 sm:gap-6 lg:grid-cols-12">
                {/* Left Column: User Input + Sticky Preview */}
                <div className="flex min-w-0 flex-col gap-5 sm:gap-6 lg:col-span-7">
                  {/* Step 1: User Selection */}
                  <section className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 shadow-xl sm:p-5">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <h2 className="flex items-center gap-2 text-sm font-bold text-white">
                        <UserSearch className="h-4 w-4 shrink-0 text-blue-400" />
                        1. ユーザーページの指定
                      </h2>
                      <div className="flex flex-wrap items-center gap-1.5 text-xs">
                        {hasValidUser ? (
                          <button
                            type="button"
                            onClick={handleClearUser}
                            className="whitespace-nowrap rounded-md border border-slate-700 bg-slate-800 px-2.5 py-0.5 text-slate-300 transition hover:border-slate-500 hover:text-white"
                          >
                            サンプル表示に戻す
                          </button>
                        ) : (
                          <span className="rounded-md border border-blue-500/30 bg-blue-500/10 px-2 py-0.5 text-[11px] font-medium text-blue-300">
                            サンプル表示中
                          </span>
                        )}
                      </div>
                    </div>

                    <form onSubmit={handleApplyUser} className="flex flex-col gap-2 sm:flex-row">
                      <input
                        type="text"
                        value={urlInput}
                        onChange={(e) => setUrlInput(e.target.value)}
                        placeholder="https://smatch-jp.com/user/1234/ または 1234"
                        className="min-w-0 flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                      />
                      <button
                        type="submit"
                        className="inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-blue-500 active:scale-[0.98]"
                      >
                        <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
                        読み込み
                      </button>
                    </form>

                    {inputError && (
                      <p className="mt-2 text-xs text-rose-400">{inputError}</p>
                    )}
                    {fetchError && (
                      <p className="mt-2 text-xs text-rose-400">{fetchError}</p>
                    )}
                    {fetchedStats && !fetchedStats.hasData && (
                      <p className="mt-2 text-xs text-amber-300">
                        ※ このユーザーは選択中のモード（{config.mode === "tokuoma" ? "特おま" : "1on1"}）の戦績がまだありません。初期値で表示しています。
                      </p>
                    )}
                  </section>

                  {/* Step 2: Live Preview */}
                  <section
                    ref={previewSectionRef}
                    className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 shadow-xl sm:p-5 lg:sticky lg:top-[92px] lg:max-h-[calc(100dvh-108px)] lg:overflow-y-auto"
                  >
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <h2 className="flex items-center gap-2 text-sm font-bold text-white">
                        <Monitor className="h-4 w-4 shrink-0 text-emerald-400" />
                        2. OBSリアルタイムプレビュー
                      </h2>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setPreviewBg("checker")}
                          className={`whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-medium transition ${previewBg === "checker"
                              ? "bg-slate-700 text-white"
                              : "bg-slate-800 text-slate-400 hover:text-white"
                            }`}
                        >
                          透過確認
                        </button>
                        <button
                          type="button"
                          onClick={() => setPreviewBg("game")}
                          className={`whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-medium transition ${previewBg === "game"
                              ? "bg-slate-700 text-white"
                              : "bg-slate-800 text-slate-400 hover:text-white"
                            }`}
                        >
                          配信画面風
                        </button>
                      </div>
                    </div>

                    {/* Preview Stage */}
                    <div
                      className={`relative overflow-hidden rounded-xl border border-slate-800 transition ${previewBg === "checker"
                          ? "checkerboard-bg"
                          : "bg-gradient-to-br from-indigo-950 via-slate-900 to-rose-950"
                        }`}
                    >
                      {previewBg === "game" && (
                        <div className="pointer-events-none absolute inset-0 flex items-center justify-center px-4 opacity-15 select-none">
                          <span className="text-center text-xl font-black tracking-widest text-white uppercase sm:text-3xl md:text-4xl">
                            STREAMING GAMEPLAY
                          </span>
                        </div>
                      )}

                      <div className="relative z-10 flex min-h-[190px] w-full overflow-x-auto p-4 sm:min-h-[240px] sm:p-6">
                        <div
                          className={
                            config.layout === "card"
                              ? "m-auto w-full max-w-[360px]"
                              : "m-auto w-max"
                          }
                        >
                          <OverlayView
                            stats={previewStats}
                            config={config}
                            sessionStartRate={sessionStartRate}
                            error={fetchError}
                            isLoading={isLoading}
                          />
                        </div>
                      </div>
                    </div>

                    {config.layout !== "card" && (
                      <p className="mt-1.5 text-right text-[11px] text-slate-500 sm:hidden">
                        ※ 横幅が大きい場合は左右にスクロールして確認できます
                      </p>
                    )}

                    {/* Animation Test Controls */}
                    <div className="mt-3 flex flex-col gap-2 rounded-xl border border-slate-800/80 bg-slate-950/60 p-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:px-3.5 sm:py-2.5">
                      <span className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
                        <Play className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                        変動アニメーションのテスト:
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                        <button
                          type="button"
                          disabled={!previewStats}
                          onClick={() => simulateMatch(16)}
                          className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-emerald-500/30 bg-emerald-600/20 px-3 py-1 text-xs font-bold text-emerald-300 transition hover:bg-emerald-600/30 disabled:opacity-40"
                        >
                          <TrendingUp className="h-3.5 w-3.5" />
                          勝利 (+16)
                        </button>
                        <button
                          type="button"
                          disabled={!previewStats}
                          onClick={() => simulateMatch(-15)}
                          className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-rose-500/30 bg-rose-600/20 px-3 py-1 text-xs font-bold text-rose-300 transition hover:bg-rose-600/30 disabled:opacity-40"
                        >
                          <TrendingDown className="h-3.5 w-3.5" />
                          敗北 (-15)
                        </button>
                        <button
                          type="button"
                          disabled={!previewStats}
                          onClick={resetPreview}
                          className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-300 transition hover:bg-slate-700 disabled:opacity-40"
                        >
                          <RotateCcw className="h-3 w-3" />
                          {fetchedStats ? "実データに戻す" : "初期値に戻す"}
                        </button>
                      </div>
                    </div>
                  </section>
                </div>

                {/* Right Column: Customization Controls */}
                <div className="min-w-0 space-y-5 sm:space-y-6 lg:col-span-5">
                  <section className="space-y-5 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 shadow-xl sm:p-5">
                    <h2 className="flex items-center gap-2 text-sm font-bold text-white">
                      <Settings2 className="h-4 w-4 shrink-0 text-purple-400" />
                      デザイン・表示カスタマイズ
                    </h2>

                    {/* Mode & Interval */}
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1.5 block text-xs font-semibold text-slate-400">
                          レート種別
                        </label>
                        <select
                          value={config.mode}
                          onChange={(e) => {
                            const nextMode = e.target.value as RateMode;
                            setConfig((prev) => ({
                              ...prev,
                              mode: nextMode,
                            }));
                            if (!config.userId) {
                              setPreviewStats((prev) =>
                                prev ? { ...prev, mode: nextMode } : prev
                              );
                            }
                          }}
                          className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-blue-500"
                        >
                          <option value="1on1">1on1 レート</option>
                          <option value="tokuoma">特おま レート</option>
                        </select>
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs font-semibold text-slate-400">
                          自動更新間隔
                        </label>
                        <select
                          value={config.interval}
                          onChange={(e) =>
                            setConfig((prev) => ({
                              ...prev,
                              interval: Number(e.target.value),
                            }))
                          }
                          className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-blue-500"
                        >
                          <option value={60}>1分ごと</option>
                          <option value={120}>2分ごと</option>
                          <option value={180}>3分ごと（推奨）</option>
                          <option value={300}>5分ごと（省エネ）</option>
                        </select>
                      </div>
                    </div>

                    {/* Layout */}
                    <div>
                      <label className="mb-2 block text-xs font-semibold text-slate-400">
                        レイアウト
                      </label>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                        {LAYOUT_OPTIONS.map((opt) => (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() =>
                              setConfig((prev) => ({ ...prev, layout: opt.value }))
                            }
                            className={`flex items-center justify-between gap-2 rounded-xl border p-2.5 text-left transition sm:block ${config.layout === opt.value
                                ? "border-blue-500 bg-blue-500/15 text-white"
                                : "border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-700 hover:text-slate-200"
                              }`}
                          >
                            <div className="text-xs font-bold shrink-0">{opt.label}</div>
                            <div className="text-[10px] opacity-75 leading-tight sm:mt-0.5">
                              {opt.desc}
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Theme */}
                    <div>
                      <label className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-400">
                        <Palette className="h-3.5 w-3.5" />
                        テーマ（{THEME_OPTIONS.length}種）
                      </label>
                      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                        {THEME_OPTIONS.map((t) => (
                          <button
                            key={t.value}
                            type="button"
                            onClick={() =>
                              setConfig((prev) => ({ ...prev, theme: t.value }))
                            }
                            className={`min-w-0 rounded-xl border px-2.5 py-2 text-left transition sm:px-3 ${config.theme === t.value
                                ? "border-blue-500 bg-blue-500/15 text-white"
                                : "border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-700 hover:text-slate-200"
                              }`}
                          >
                            <div className="flex min-w-0 items-center gap-1.5">
                              <span
                                className="h-3 w-3 shrink-0 rounded-full"
                                style={{
                                  background: t.swatchBg,
                                  border: `1.5px solid ${t.swatchBorder}`,
                                }}
                              />
                              <span className="truncate text-xs font-bold">{t.label}</span>
                            </div>
                            <div className="mt-0.5 text-[10px] opacity-70 truncate">
                              {t.desc}
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Font Family */}
                    <div>
                      <label className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-400">
                        <Type className="h-3.5 w-3.5" />
                        フォント（{FONT_FAMILY_OPTIONS.length}種）
                      </label>
                      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                        {FONT_FAMILY_OPTIONS.map((f) => (
                          <button
                            key={f.value}
                            type="button"
                            onClick={() =>
                              setConfig((prev) => ({ ...prev, fontFamily: f.value }))
                            }
                            className={`min-w-0 rounded-xl border px-2.5 py-2 text-left transition sm:px-3 ${config.fontFamily === f.value
                                ? "border-blue-500 bg-blue-500/15 text-white"
                                : "border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-700 hover:text-slate-200"
                              }`}
                          >
                            <div className="flex items-baseline justify-between gap-1">
                              <span
                                className="text-xs font-bold truncate"
                                style={{ fontFamily: f.baseFont }}
                              >
                                {f.label}
                              </span>
                              <span
                                className="text-[11px] font-bold text-sky-300/90 tabular-nums shrink-0"
                                style={{ fontFamily: f.numFont }}
                              >
                                1850
                              </span>
                            </div>
                            <div className="mt-0.5 text-[10px] opacity-70 truncate">
                              {f.desc}
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Accent Color */}
                    <div className="space-y-3 rounded-xl border border-slate-800/80 bg-slate-950/40 p-3.5">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-semibold text-slate-400">
                          アクセントカラー
                        </label>
                        <span className="font-mono text-[11px] text-slate-400">
                          {config.accentColor}
                        </span>
                      </div>

                      {/* Picker + HEX input + Save custom color */}
                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          type="color"
                          value={config.accentColor}
                          onChange={(e) => applyAccentColor(e.target.value)}
                          className="h-9 w-11 shrink-0 cursor-pointer rounded-lg border border-slate-700 bg-transparent p-0.5"
                          aria-label="カラーピッカー"
                        />
                        <input
                          type="text"
                          value={hexInput}
                          maxLength={7}
                          onChange={(e) => handleHexInputChange(e.target.value)}
                          onBlur={handleHexInputBlur}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              handleHexInputBlur();
                            }
                          }}
                          placeholder="#3b82f6"
                          className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 font-mono text-xs text-white outline-none transition focus:border-blue-500 sm:w-28 sm:flex-none"
                          aria-label="HEXカラーコード"
                        />
                        <button
                          type="button"
                          disabled={!canAddCustomColor}
                          onClick={handleAddCustomColor}
                          className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border border-blue-500/40 bg-blue-500/15 px-3 py-1.5 text-xs font-bold text-blue-200 transition hover:bg-blue-500/25 disabled:cursor-not-allowed disabled:opacity-45"
                        >
                          {isCurrentColorSaved ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-emerald-400" />
                              追加済み
                            </>
                          ) : (
                            <>
                              <Plus className="h-3.5 w-3.5" />
                              マイカラーに追加
                            </>
                          )}
                        </button>
                      </div>

                      {/* Presets */}
                      <div>
                        <div className="mb-1.5 text-[10px] font-medium text-slate-500">
                          プリセット
                        </div>
                        <div className="flex flex-wrap gap-2 sm:gap-1.5">
                          {COLOR_PRESETS.map((c) => (
                            <button
                              key={c}
                              type="button"
                              onClick={() => applyAccentColor(c)}
                              className={`h-7 w-7 rounded-full border transition sm:h-6 sm:w-6 ${config.accentColor.toLowerCase() === c
                                  ? "scale-110 border-white ring-2 ring-blue-400/50"
                                  : "border-white/20 opacity-85 hover:opacity-100"
                                }`}
                              style={{ backgroundColor: c }}
                              aria-label={`プリセットカラー ${c}`}
                            />
                          ))}
                        </div>
                      </div>

                      {/* User-defined custom colors */}
                      <div className="border-t border-slate-800/80 pt-2.5">
                        <div className="mb-1.5 flex items-center justify-between text-[10px] font-medium text-slate-500">
                          <span>ユーザー定義カラー</span>
                          <span>
                            {customColors.length} / {MAX_CUSTOM_COLORS}
                          </span>
                        </div>
                        {customColors.length === 0 ? (
                          <p className="text-[11px] text-slate-500">
                            カラーピッカーやHEX入力で好きな色を選び、「マイカラーに追加」で保存できます。
                          </p>
                        ) : (
                          <div className="flex flex-wrap gap-1.5">
                            {customColors.map((c) => {
                              const isSelected =
                                config.accentColor.toLowerCase() === c;
                              return (
                                <div
                                  key={c}
                                  className={`inline-flex items-center gap-1 rounded-full border pl-1.5 pr-1 py-0.5 transition ${isSelected
                                      ? "border-white bg-slate-800 text-white"
                                      : "border-slate-700/80 bg-slate-900/90 text-slate-300 hover:border-slate-500"
                                    }`}
                                >
                                  <button
                                    type="button"
                                    onClick={() => applyAccentColor(c)}
                                    className="inline-flex items-center gap-1.5 text-[11px] font-mono"
                                    aria-label={`ユーザー定義カラー ${c} を選択`}
                                  >
                                    <span
                                      className="h-3.5 w-3.5 rounded-full border border-white/25"
                                      style={{ backgroundColor: c }}
                                    />
                                    <span>{c}</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleRemoveCustomColor(c);
                                    }}
                                    className="rounded-full p-1 text-slate-400 transition hover:bg-slate-700 hover:text-rose-300 sm:p-0.5"
                                    aria-label={`ユーザー定義カラー ${c} を削除`}
                                  >
                                    <X className="h-3 w-3" />
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Background Opacity */}
                    <div>
                      <label className="mb-1.5 flex items-center justify-between text-xs font-semibold text-slate-400">
                        <span>背景の不透明度</span>
                        <span className="font-mono text-slate-200">{config.bgOpacity}%</span>
                      </label>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        step={5}
                        value={config.bgOpacity}
                        onChange={(e) =>
                          setConfig((prev) => ({
                            ...prev,
                            bgOpacity: Number(e.target.value),
                          }))
                        }
                        className="w-full accent-blue-500"
                      />
                    </div>

                    {/* Font size & Diff mode */}
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1.5 block text-xs font-semibold text-slate-400">
                          文字サイズ
                        </label>
                        <select
                          value={config.fontSize}
                          onChange={(e) =>
                            setConfig((prev) => ({
                              ...prev,
                              fontSize: e.target.value as OverlayFontSize,
                            }))
                          }
                          className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-blue-500"
                        >
                          <option value="sm">小 (Compact)</option>
                          <option value="md">中 (標準)</option>
                          <option value="lg">大 (Large)</option>
                          <option value="xl">特大 (XL)</option>
                        </select>
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs font-semibold text-slate-400">
                          増減の表示方法
                        </label>
                        <select
                          value={config.diffMode}
                          onChange={(e) =>
                            setConfig((prev) => ({
                              ...prev,
                              diffMode: e.target.value as DiffMode,
                            }))
                          }
                          className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-blue-500"
                        >
                          <option value="both">前日比 + 配信比</option>
                          <option value="day">前日比のみ</option>
                          <option value="session">配信開始比のみ</option>
                        </select>
                      </div>
                    </div>

                    {/* Visibility Toggles */}
                    <div>
                      <label className="mb-2 block text-xs font-semibold text-slate-400">
                        表示項目のオン / オフ
                      </label>
                      <div className="grid grid-cols-1 gap-2 min-[380px]:grid-cols-2">
                        {(
                          [
                            ["showName", "プレイヤー名"],
                            ["showSeason", "シーズン・種別"],
                            ["showMaxRate", "最高レート"],
                            ["showRecord", "勝敗数 (X勝Y敗)"],
                            ["showWinRate", "勝率 (%)"],
                            ["showStreak", "連勝バッジ"],
                            ["showDayDiff", "前日比 / 配信比"],
                            ["showRank", "現在順位"],
                            ["enableAnimation", "変動アニメーション"],
                          ] as const
                        ).map(([key, label]) => {
                          const active = Boolean(config[key]);
                          return (
                            <button
                              key={key}
                              type="button"
                              onClick={() => updateToggle(key, !active)}
                              className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-xs font-medium transition ${active
                                  ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-200"
                                  : "border-slate-800 bg-slate-950/60 text-slate-500 hover:text-slate-300"
                                }`}
                            >
                              <span className="truncate">{label}</span>
                              <span
                                className={`h-2.5 w-2.5 shrink-0 rounded-full ${active ? "bg-emerald-400" : "bg-slate-700"
                                  }`}
                              />
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </section>
                </div>
              </div>

              {/* Step 3: OBS URL & Guide */}
              <section className="mt-5 rounded-2xl border border-blue-500/30 bg-gradient-to-b from-slate-900 to-slate-900/90 p-4 shadow-xl sm:mt-6 sm:p-5">
                <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-white">
                  <Sparkles className="h-4 w-4 shrink-0 text-amber-400" />
                  3. OBS用オーバーレイURL
                </h2>

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-start lg:gap-6">
                  <div className="min-w-0 lg:col-span-7">
                    <div className="flex flex-col gap-2 sm:flex-row">
                      <input
                        type="text"
                        readOnly
                        value={
                          hasValidUser
                            ? fullOverlayUrl
                            : "ユーザーURLまたはIDを読み込むとOBS用URLが生成されます"
                        }
                        onClick={(e) => {
                          if (hasValidUser) e.currentTarget.select();
                        }}
                        className={`min-w-0 flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 font-mono text-xs outline-none ${hasValidUser ? "text-sky-300" : "text-slate-500"
                          }`}
                      />
                      <div className="grid grid-cols-2 gap-2 sm:flex sm:shrink-0">
                        <button
                          type="button"
                          disabled={!hasValidUser}
                          onClick={handleCopy}
                          className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-500 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          {copied ? (
                            <>
                              <Check className="h-4 w-4" />
                              コピー完了
                            </>
                          ) : (
                            <>
                              <Copy className="h-4 w-4" />
                              URLをコピー
                            </>
                          )}
                        </button>
                        {hasValidUser ? (
                          <a
                            href={overlayPath}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-slate-700"
                          >
                            開く
                            <ExternalLink className="h-4 w-4" />
                          </a>
                        ) : (
                          <span
                            aria-disabled="true"
                            className="inline-flex cursor-not-allowed items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-sm font-medium text-slate-500 opacity-50"
                          >
                            開く
                            <ExternalLink className="h-4 w-4" />
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="min-w-0 space-y-2 rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 text-xs text-slate-300 sm:p-4 lg:col-span-5">
                    <div className="font-bold text-white">OBS Studio への追加手順</div>
                    <ol className="list-decimal list-inside space-y-1 text-slate-400">
                      <li>
                        OBS の「ソース」パネルの <strong className="text-slate-200">+</strong> から「<strong className="text-slate-200">ブラウザ</strong>」を選択
                      </li>
                      <li>
                        URL欄に上でコピーしたURLを貼り付け
                      </li>
                      <li>
                        推奨サイズ：幅 <code className="rounded bg-slate-800 px-1.5 py-0.5 text-sky-300">{obsSize.width}</code> × 高さ <code className="rounded bg-slate-800 px-1.5 py-0.5 text-sky-300">{obsSize.height}</code>
                      </li>
                      <li>
                        背景は自動で透過されます（カスタムCSSは空のままでOK）
                      </li>
                    </ol>
                  </div>
                </div>
              </section>

              {/* Affiliate Banner (Dashboard only; never rendered on /overlay) */}
              <AffiliateBanner className="mt-6" />
            </main>

            <footer className="mt-6 border-t border-slate-800/80 bg-slate-900/40">
              <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8">
                <div className="space-y-0.5 text-center sm:text-left">
                  <p>
                    ※ 本ツールは「スマッチ（smatch-jp.com）」の非公式ファンメイドツールです。
                  </p>
                  {AFFILIATE_DISCLOSURE.isAmazonAssociate && (
                    <p>
                      Amazonのアソシエイトとして、当サイトは適格販売により収入を得ています。
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-4">
                  <Link
                    href="/privacy"
                    className="text-slate-400 underline-offset-4 transition hover:text-slate-200 hover:underline"
                  >
                    プライバシーポリシー
                  </Link>
                  <a
                    href="https://smatch-jp.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-slate-400 underline-offset-4 transition hover:text-slate-200 hover:underline"
                  >
                    スマッチ公式サイト
                  </a>
                </div>
              </div>
            </footer>

            {/* Help Modal */}
            {isHelpOpen && (
              <div
                className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm sm:p-4"
                onClick={() => setIsHelpOpen(false)}
                role="dialog"
                aria-modal="true"
                aria-labelledby="help-modal-title"
              >
                <div
                  className="relative flex max-h-[90dvh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 text-slate-100 shadow-2xl"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex shrink-0 items-center justify-between gap-2 border-b border-slate-800 px-4 py-3.5 sm:px-8 sm:py-5">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <HelpCircle className="h-6 w-6 shrink-0 text-blue-400" />
                      <h2 id="help-modal-title" className="truncate text-lg font-extrabold text-white sm:text-2xl">
                        かんたん使い方ガイド
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsHelpOpen(false)}
                      className="shrink-0 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
                      aria-label="閉じる"
                    >
                      <X className="h-6 w-6" />
                    </button>
                  </div>

                  <div className="flex-1 space-y-6 overflow-y-auto px-4 py-4 text-sm leading-relaxed text-slate-300 sm:px-8 sm:py-6 sm:text-base">
                    {/* 3 Steps */}
                    <div className="space-y-3">
                      <h3 className="text-base sm:text-lg font-bold tracking-wider text-blue-400 uppercase">
                        導入までの 3 ステップ
                      </h3>
                      <div className="grid gap-3.5 sm:grid-cols-3">
                        <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
                          <div className="mb-1.5 text-base font-bold text-white">
                            STEP 1. ユーザー指定
                          </div>
                          <p className="text-sm sm:text-base leading-relaxed text-slate-300">
                            自分のスマッチのユーザーページURL（例: <code className="break-all text-sky-300">https://smatch-jp.com/user/1234/</code>）または数字IDを入力して「読み込み」を押します。
                          </p>
                        </div>
                        <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
                          <div className="mb-1.5 text-base font-bold text-white">
                            STEP 2. デザイン調整
                          </div>
                          <p className="text-sm sm:text-base leading-relaxed text-slate-300">
                            カスタマイズパネルでテーマ・フォント・レイアウト・色・表示項目を好みに合わせて調整し、プレビューで確認します。
                          </p>
                        </div>
                        <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
                          <div className="mb-1.5 text-base font-bold text-white">
                            STEP 3. OBSへ貼り付け
                          </div>
                          <p className="text-sm sm:text-base leading-relaxed text-slate-300">
                            生成された「OBS用オーバーレイURL」をコピーし、OBS Studio の「ブラウザ」ソースに貼り付けます。
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* OBS Settings */}
                    <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950/70 p-4 sm:p-5">
                      <h3 className="text-base sm:text-lg font-bold tracking-wider text-emerald-400 uppercase">
                        OBS Studio での設定手順
                      </h3>
                      <ol className="list-decimal list-inside space-y-2 text-sm sm:text-base leading-relaxed text-slate-300">
                        <li>
                          OBS の「ソース」欄の <strong>+</strong> ボタンから「<strong>ブラウザ</strong>」を追加します。
                        </li>
                        <li>
                          「URL」欄にコピーした専用URLをそのまま貼り付けます。
                        </li>
                        <li>
                          「幅」「高さ」に画面に表示されている推奨サイズ（横長バーなら <code className="rounded bg-slate-800 px-1.5 py-0.5 text-sky-300">880 × 150</code>、カード型なら <code className="rounded bg-slate-800 px-1.5 py-0.5 text-sky-300">420 × 300</code>）を入力します。
                        </li>
                        <li>
                          背景は自動で透過されるため、クロマキーやカスタムCSSの設定は不要です。
                        </li>
                      </ol>
                    </div>

                    {/* Tips / FAQ */}
                    <div className="space-y-3">
                      <h3 className="text-base sm:text-lg font-bold tracking-wider text-amber-400 uppercase">
                        よくある質問・便利な機能
                      </h3>
                      <ul className="space-y-3 text-sm sm:text-base leading-relaxed text-slate-300">
                        <li>
                          <strong className="text-white">Q. 配信中に自動で更新されますか？</strong><br />
                          はい。設定した「自動更新間隔」（推奨：3分ごと）で最新レートを取得し、変動があった場合は自動でカウントアップ／ダウン演出が再生されます。1試合に数分かかるため3分間隔でも十分リアルタイムに反映され、長時間放置時は自動で通信頻度を下げる省負荷設計になっています。
                        </li>
                        <li>
                          <strong className="text-white">Q. 「配信比」とは何ですか？</strong><br />
                          OBSでオーバーレイを読み込んだ時点のレートを基準にした、その配信内でのレート増減です。やり直したい場合はOBSのブラウザソースを「再読み込み（キャッシュの更新）」するとリセットされます。
                        </li>
                        <li>
                          <strong className="text-white">Q. 別の人にも使ってもらえますか？</strong><br />
                          はい。URLのパラメータに設定がすべて保存されているため、各自がこのページで自分のURLを生成するだけで何人でも使えます。
                        </li>
                      </ul>
                    </div>
                  </div>

                  <div className="flex shrink-0 justify-end border-t border-slate-800 px-4 py-3.5 sm:px-8 sm:py-4">
                    <button
                      type="button"
                      onClick={() => setIsHelpOpen(false)}
                      className="w-full rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-blue-500 sm:w-auto sm:text-base"
                    >
                      閉じる
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
          );
}
