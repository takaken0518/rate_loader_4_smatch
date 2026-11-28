"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { parseOverlayConfig } from "@/lib/smatch";
import { OverlayView } from "@/components/OverlayView";
import type { PlayerStats } from "@/types/smatch";

const IDLE_THRESHOLD_MS = 60 * 60 * 1000; // 60 minutes without any stat change
const MAX_IDLE_INTERVAL_SEC = 600; // 10 minutes cap when idle
const MIN_VISIBILITY_REFETCH_MS = 60_000; // Avoid immediate refetch within 60s

function computeNextDelayMs(
  baseIntervalSec: number,
  lastChangedAt: number
): number {
  const isIdle = Date.now() - lastChangedAt >= IDLE_THRESHOLD_MS;
  const effectiveSec = isIdle
    ? Math.min(MAX_IDLE_INTERVAL_SEC, baseIntervalSec * 2)
    : baseIntervalSec;
  // +/-10% jitter to prevent thundering herd across thousands of clients
  const jitter = 0.9 + Math.random() * 0.2;
  return Math.round(effectiveSec * 1000 * jitter);
}

export function OverlayClient() {
  const searchParams = useSearchParams();

  const config = useMemo(
    () => parseOverlayConfig(searchParams),
    [searchParams]
  );

  const [stats, setStats] = useState<PlayerStats | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [sessionStartRate, setSessionStartRate] = useState<number | null>(null);
  const sessionKeyRef = useRef<string>("");
  const lastFetchAtRef = useRef<number>(0);
  const lastSnapshotRef = useRef<string>("");
  const lastChangedAtRef = useRef<number>(0);

  // Ensure OBS browser source background stays completely transparent
  useEffect(() => {
    document.documentElement.style.background = "transparent";
    document.body.style.background = "transparent";
  }, []);

  useEffect(() => {
    if (!config.userId) {
      return;
    }

    let active = true;
    let timerId: ReturnType<typeof setTimeout> | null = null;
    const key = `${config.userId}:${config.mode}`;
    lastChangedAtRef.current = Date.now();
    lastSnapshotRef.current = "";

    const scheduleNext = () => {
      if (!active) return;
      if (timerId) clearTimeout(timerId);
      const delay = computeNextDelayMs(
        config.interval,
        lastChangedAtRef.current
      );
      timerId = setTimeout(() => {
        if (!active) return;
        if (document.hidden) {
          scheduleNext();
          return;
        }
        void runAndSchedule();
      }, delay);
    };

    const fetchOnce = async () => {
      lastFetchAtRef.current = Date.now();
      try {
        const res = await fetch(
          `/api/smatch/user/${encodeURIComponent(config.userId)}?mode=${config.mode}`
        );
        const data = await res.json();
        if (!active) return;
        if (!res.ok) {
          setError(data?.error ?? "データ取得エラー");
          return;
        }

        const playerStats = data as PlayerStats;
        const snapshot = `${playerStats.rate}:${playerStats.wins}:${playerStats.losses}:${playerStats.maxRate}`;
        if (lastSnapshotRef.current && lastSnapshotRef.current !== snapshot) {
          lastChangedAtRef.current = Date.now();
        }
        lastSnapshotRef.current = snapshot;

        setStats(playerStats);
        setError(null);

        if (sessionKeyRef.current !== key) {
          sessionKeyRef.current = key;
          setSessionStartRate(playerStats.rate);
        } else {
          setSessionStartRate((prev) =>
            prev === null ? playerStats.rate : prev
          );
        }
      } catch {
        if (active) {
          setError("ネットワークエラー");
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    const runAndSchedule = async () => {
      await fetchOnce();
      scheduleNext();
    };

    const onVisibilityChange = () => {
      if (!document.hidden && active) {
        const elapsed = Date.now() - lastFetchAtRef.current;
        if (elapsed >= MIN_VISIBILITY_REFETCH_MS) {
          void runAndSchedule();
        }
      }
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    void runAndSchedule();

    return () => {
      active = false;
      if (timerId) clearTimeout(timerId);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [config.userId, config.mode, config.interval]);

  const hasUserId = Boolean(config.userId);
  const effectiveStats = hasUserId ? stats : null;
  const effectiveError = hasUserId
    ? error
    : "URLに有効なユーザーID (uid) が指定されていません。";
  const effectiveLoading = hasUserId ? isLoading : false;

  return (
    <main className="min-h-screen w-full overflow-x-auto bg-transparent p-3">
      <OverlayView
        stats={effectiveStats}
        config={config}
        sessionStartRate={hasUserId ? sessionStartRate : null}
        error={effectiveError}
        isLoading={effectiveLoading}
      />
    </main>
  );
}
