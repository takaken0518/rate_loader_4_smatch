"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Flame,
  TrendingDown,
  TrendingUp,
  Trophy,
  Medal,
  Swords,
  AlertCircle,
} from "lucide-react";
import { getRankMeta } from "@/lib/smatch";
import { getFontFamilyVars, getThemeVisuals } from "@/lib/overlay-theme";
import type { OverlayConfig, PlayerStats } from "@/types/smatch";

interface OverlayViewProps {
  stats: PlayerStats | null;
  config: OverlayConfig;
  sessionStartRate: number | null;
  error?: string | null;
  isLoading?: boolean;
}

function useAnimatedNumber(target: number, enabled: boolean, duration = 750): number {
  const [display, setDisplay] = useState(target);
  const currentRef = useRef(target);

  useEffect(() => {
    if (!enabled) {
      currentRef.current = target;
      return;
    }

    const from = currentRef.current;
    if (from === target) return;

    let rafId = 0;
    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      // easeOutCubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const nextValue = Math.round(from + (target - from) * eased);
      currentRef.current = nextValue;
      setDisplay(nextValue);

      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        currentRef.current = target;
        setDisplay(target);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [target, enabled, duration]);

  return enabled ? display : target;
}

function formatSigned(val: number): string {
  if (val > 0) return `+${val}`;
  return String(val);
}

const FONT_SCALE = {
  sm: {
    rate: "text-2xl",
    sub: "text-sm",
    label: "text-[10px]",
    name: "text-xs",
    padH: "px-3.5 py-2",
    padC: "p-3.5",
  },
  md: {
    rate: "text-3xl",
    sub: "text-base",
    label: "text-[11px]",
    name: "text-sm",
    padH: "px-5 py-3",
    padC: "p-4",
  },
  lg: {
    rate: "text-4xl",
    sub: "text-lg",
    label: "text-xs",
    name: "text-base",
    padH: "px-6 py-3.5",
    padC: "p-5",
  },
  xl: {
    rate: "text-5xl",
    sub: "text-xl",
    label: "text-xs",
    name: "text-lg",
    padH: "px-7 py-4",
    padC: "p-6",
  },
} as const;

export function OverlayView({
  stats,
  config,
  sessionStartRate,
  error,
  isLoading,
}: OverlayViewProps) {
  const prevRateRef = useRef<number | null>(null);
  const [deltaEvent, setDeltaEvent] = useState<{
    delta: number;
    type: "up" | "down";
    key: number;
  } | null>(null);

  useEffect(() => {
    if (!stats) return;
    if (prevRateRef.current === null) {
      prevRateRef.current = stats.rate;
      return;
    }

    const diff = stats.rate - prevRateRef.current;
    if (diff !== 0) {
      prevRateRef.current = stats.rate;
      if (config.enableAnimation) {
        setDeltaEvent({
          delta: diff,
          type: diff > 0 ? "up" : "down",
          key: Date.now(),
        });
      }
    }
  }, [stats, config.enableAnimation]);

  useEffect(() => {
    if (!deltaEvent) return;
    const timer = setTimeout(() => setDeltaEvent(null), 3600);
    return () => clearTimeout(timer);
  }, [deltaEvent]);

  const animatedRate = useAnimatedNumber(
    stats?.rate ?? 1500,
    config.enableAnimation
  );
  const animatedMaxRate = useAnimatedNumber(
    stats?.maxRate ?? 1500,
    config.enableAnimation
  );

  const scale = FONT_SCALE[config.fontSize];
  const rankMeta = getRankMeta(stats?.title);

  const { containerStyle, palette } = useMemo(
    () => getThemeVisuals(config.theme, config.accentColor, config.bgOpacity),
    [config.theme, config.accentColor, config.bgOpacity]
  );

  const fontVars = useMemo(
    () => getFontFamilyVars(config.fontFamily),
    [config.fontFamily]
  );

  const rootStyle = useMemo<React.CSSProperties>(
    () => ({
      ...containerStyle,
      fontFamily: fontVars.baseFont,
      ...(fontVars.isSingleWeight ? { fontSynthesis: "none" } : {}),
    }),
    [containerStyle, fontVars]
  );

  const numFontStyle = useMemo<React.CSSProperties>(
    () => ({ fontFamily: fontVars.numFont }),
    [fontVars.numFont]
  );

  const animGlowClass =
    deltaEvent?.type === "up"
      ? "animate-glow-win"
      : deltaEvent?.type === "down"
        ? "animate-glow-lose"
        : "";

  const renderKawaiiDecor = (compact = false) => {
    if (!palette.showKawaiiDecor) return null;
    return (
      <span
        aria-hidden="true"
        className={`pointer-events-none select-none opacity-75 ${compact
            ? "text-[10px] leading-none"
            : "absolute right-2.5 top-1.5 text-[11px] leading-none tracking-widest"
          }`}
        style={{ color: config.accentColor }}
      >
        ✦♥
      </span>
    );
  };

  if (!stats && isLoading) {
    return (
      <div
        style={rootStyle}
        className={`inline-flex max-w-full items-center gap-2.5 ${palette.compactRadius} ${palette.textSecondary} ${scale.padH}`}
      >
        <span
          className="h-2.5 w-2.5 shrink-0 animate-pulse rounded-full"
          style={{ backgroundColor: config.accentColor }}
        />
        <span className="text-sm font-medium">スマッチからレートを取得中...</span>
      </div>
    );
  }

  if (!stats && error) {
    return (
      <div
        style={rootStyle}
        className={`inline-flex max-w-full items-center gap-2 ${palette.compactRadius} ${palette.loseText} ${scale.padH}`}
      >
        <AlertCircle className="h-4 w-4 shrink-0" />
        <span className="text-sm font-medium break-words">{error}</span>
      </div>
    );
  }

  if (!stats) return null;

  const sessionDiff =
    sessionStartRate !== null ? stats.rate - sessionStartRate : 0;

  const renderDiffBadges = () => {
    if (!config.showDayDiff) return null;
    const showDay = config.diffMode === "day" || config.diffMode === "both";
    const showSession =
      config.diffMode === "session" || config.diffMode === "both";

    return (
      <div className="flex flex-col justify-center">
        <span
          className={`${scale.label} font-medium tracking-wider ${palette.textMuted} uppercase`}
        >
          {config.diffMode === "session"
            ? "配信比"
            : config.diffMode === "day"
              ? "前日比"
              : "前日 / 配信比"}
        </span>
        <div
          style={numFontStyle}
          className={`flex items-center gap-2 font-bold ${scale.sub}`}
        >
          {showDay && (
            <span
              className={
                stats.dayDiff > 0
                  ? palette.winText
                  : stats.dayDiff < 0
                    ? palette.loseText
                    : palette.textSecondary
              }
            >
              {formatSigned(stats.dayDiff)}
            </span>
          )}
          {showDay && showSession && (
            <span className={`${palette.textSubtle} text-xs`}>/</span>
          )}
          {showSession && (
            <span
              className={
                sessionDiff > 0
                  ? palette.sessionPosText
                  : sessionDiff < 0
                    ? palette.sessionNegText
                    : palette.textMuted
              }
              title="オーバーレイ起動時からの差分"
            >
              {formatSigned(sessionDiff)}
            </span>
          )}
        </div>
      </div>
    );
  };

  const renderDeltaPopup = () => {
    if (!deltaEvent) return null;
    const isUp = deltaEvent.type === "up";
    return (
      <span
        key={deltaEvent.key}
        style={numFontStyle}
        className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-black tracking-tight shadow-lg ${isUp
            ? "animate-rate-up bg-emerald-500/95 text-slate-950"
            : "animate-rate-down bg-rose-500/95 text-white"
          }`}
      >
        {isUp ? (
          <TrendingUp className="h-3.5 w-3.5" />
        ) : (
          <TrendingDown className="h-3.5 w-3.5" />
        )}
        {formatSigned(deltaEvent.delta)}
      </span>
    );
  };

  // COMPACT LAYOUT
  if (config.layout === "compact") {
    const showSideAccentBar =
      palette.showAccentBar && config.theme !== "kawaii" && config.theme !== "cyber";

    return (
      <div
        style={rootStyle}
        className={`relative inline-flex max-w-full flex-wrap items-center gap-x-4 gap-y-1.5 ${palette.compactRadius} ${palette.textPrimary} transition-all duration-300 ${scale.padH} ${animGlowClass}`}
      >
        {showSideAccentBar && (
          <div
            className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full"
            style={{ backgroundColor: config.accentColor }}
          />
        )}

        {palette.showAccentBar && config.theme === "kawaii" && (
          <span
            className="h-2.5 w-2.5 shrink-0 rounded-full shadow-sm"
            style={{ backgroundColor: config.accentColor }}
          />
        )}

        {config.showName && (
          <div
            className={`flex items-center gap-2 border-r ${palette.dividerBorder} pr-3 ${showSideAccentBar ? "pl-1" : ""
              }`}
          >
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{
                backgroundColor: rankMeta.color,
                boxShadow: `0 0 8px ${rankMeta.glow}`,
              }}
            />
            <span
              className={`font-bold tracking-tight ${scale.name} max-w-[140px] truncate`}
            >
              {stats.name}
            </span>
          </div>
        )}

        <div
          className={`flex items-baseline gap-2 ${!config.showName && showSideAccentBar ? "pl-1" : ""
            }`}
        >
          <span className={`${scale.label} font-semibold ${palette.textMuted}`}>
            RATE
          </span>
          <span
            style={numFontStyle}
            className={`${scale.rate} font-black tracking-tight tabular-nums`}
          >
            {animatedRate}
          </span>
          {renderDeltaPopup()}
        </div>

        {config.showMaxRate && (
          <div className={`flex items-baseline gap-1 ${palette.textSecondary}`}>
            <span className={`${scale.label} ${palette.textMuted}`}>MAX</span>
            <span
              style={numFontStyle}
              className={`${scale.sub} font-bold tabular-nums`}
            >
              {animatedMaxRate}
            </span>
          </div>
        )}

        {(config.showRecord || config.showWinRate) && (
          <div
            style={numFontStyle}
            className={`flex items-baseline gap-1.5 font-bold ${scale.sub}`}
          >
            {config.showRecord && (
              <span>
                <span className={palette.winText}>{stats.wins}W</span>
                <span className={`mx-0.5 ${palette.textSubtle}`}>-</span>
                <span className={palette.loseText}>{stats.losses}L</span>
              </span>
            )}
            {config.showWinRate && (
              <span className={`text-xs ${palette.textMuted}`}>
                ({stats.winRate}%)
              </span>
            )}
          </div>
        )}

        {config.showStreak && stats.streak > 0 && (
          <div
            className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-bold ${palette.streakBadge}`}
          >
            <Flame className={`h-3.5 w-3.5 ${palette.streakIcon}`} />
            {stats.streak}連勝
          </div>
        )}

        {renderKawaiiDecor(true)}
      </div>
    );
  }

  // CARD LAYOUT
  if (config.layout === "card") {
    return (
      <div
        style={rootStyle}
        className={`relative w-full max-w-[360px] ${palette.containerRadius} ${palette.textPrimary} transition-all duration-300 ${scale.padC} ${animGlowClass}`}
      >
        {palette.showAccentBar && config.theme !== "cyber" && (
          <div
            className="absolute top-0 left-5 right-5 h-1 rounded-b-full"
            style={{ backgroundColor: config.accentColor }}
          />
        )}

        {renderKawaiiDecor(false)}

        {/* Header */}
        <div
          className={`flex items-center justify-between gap-2 pb-2.5 border-b ${palette.dividerBorder}`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-black text-slate-950 shadow-sm"
              style={{
                backgroundColor: stats.avatarColor,
              }}
            >
              {stats.name.slice(0, 1).toUpperCase()}
            </span>
            <div className="min-w-0">
              {config.showName && (
                <div className={`truncate font-bold leading-tight ${scale.name}`}>
                  {stats.name}
                </div>
              )}
              <div
                className={`flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] ${palette.textMuted}`}
              >
                {config.showSeason && stats.seasonName && (
                  <span>{stats.seasonName}</span>
                )}
                <span>•</span>
                <span>{stats.mode === "tokuoma" ? "特おま" : "1on1"}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <span
              className="rounded-md px-2 py-0.5 text-[11px] font-bold tracking-wide"
              style={palette.rankBadgeStyle(rankMeta.color)}
            >
              {rankMeta.label}
            </span>
            {config.showRank && stats.rank !== null && (
              <span
                style={numFontStyle}
                className={`text-xs font-bold ${palette.textSecondary}`}
              >
                #{stats.rank}
              </span>
            )}
          </div>
        </div>

        {/* Main Rate */}
        <div className="my-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div
              className={`${scale.label} font-semibold tracking-wider ${palette.textMuted} uppercase`}
            >
              現在レート
            </div>
            <div className="flex items-center gap-2.5">
              <span
                style={numFontStyle}
                className={`${scale.rate} font-black tracking-tight tabular-nums`}
              >
                {animatedRate}
              </span>
              {renderDeltaPopup()}
            </div>
          </div>

          {config.showStreak && stats.streak > 0 && (
            <div
              className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold ${palette.streakBadge}`}
            >
              <Flame className={`h-4 w-4 ${palette.streakIcon}`} />
              <span>{stats.streak}連勝</span>
            </div>
          )}
        </div>

        {/* Stats Grid */}
        <div
          className={`grid grid-cols-2 gap-2.5 pt-2.5 border-t ${palette.dividerBorder}`}
        >
          {config.showMaxRate && (
            <div className={`min-w-0 rounded-lg px-2.5 py-1.5 sm:px-3 ${palette.cellSurface}`}>
              <div
                className={`${scale.label} flex items-center gap-1 ${palette.textMuted}`}
              >
                <Trophy className={`h-3 w-3 shrink-0 ${palette.trophyIcon}`} />
                最高レート
              </div>
              <div
                style={numFontStyle}
                className={`${scale.sub} font-bold tabular-nums`}
              >
                {animatedMaxRate}
              </div>
            </div>
          )}

          {(config.showRecord || config.showWinRate) && (
            <div className={`min-w-0 rounded-lg px-2.5 py-1.5 sm:px-3 ${palette.cellSurface}`}>
              <div
                className={`${scale.label} flex items-center gap-1 ${palette.textMuted}`}
              >
                <Swords className={`h-3 w-3 shrink-0 ${palette.swordIcon}`} />
                対戦成績
              </div>
              <div
                style={numFontStyle}
                className={`${scale.sub} flex flex-wrap items-baseline gap-x-1 font-bold tabular-nums`}
              >
                {config.showRecord && (
                  <span>
                    <span className={palette.winText}>{stats.wins}勝</span>{" "}
                    <span className={palette.loseText}>{stats.losses}敗</span>
                  </span>
                )}
                {config.showWinRate && (
                  <span className={`text-xs ${palette.textMuted}`}>
                    {config.showRecord
                      ? `(${stats.winRate}%)`
                      : `${stats.winRate}%`}
                  </span>
                )}
              </div>
            </div>
          )}

          {config.showDayDiff && (
            <div
              className={`col-span-2 flex flex-wrap items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 sm:px-3 ${palette.cellSurface}`}
            >
              {renderDiffBadges()}
              {config.showRank &&
                stats.rank !== null &&
                stats.rankTotal !== null && (
                  <div className="text-right">
                    <div className={`${scale.label} ${palette.textMuted}`}>
                      順位
                    </div>
                    <div
                      style={numFontStyle}
                      className={`text-xs font-bold ${palette.textSecondary}`}
                    >
                      {stats.rank} / {stats.rankTotal}位
                    </div>
                  </div>
                )}
            </div>
          )}
        </div>

        {error && (
          <div className="mt-2 flex items-center gap-1 text-[10px] text-amber-400">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
            再取得待機中...
          </div>
        )}
      </div>
    );
  }

  // HORIZONTAL BAR LAYOUT (Default)
  return (
    <div
      style={rootStyle}
      className={`relative inline-flex max-w-full flex-wrap items-center gap-x-6 gap-y-2 ${palette.containerRadius} ${palette.textPrimary} transition-all duration-300 ${scale.padH} ${animGlowClass}`}
    >
      {/* Accent indicator bar on left */}
      {palette.showAccentBar && config.theme !== "cyber" && (
        <div
          className={`absolute left-0 w-1 rounded-r-full ${config.theme === "kawaii" ? "top-3.5 bottom-3.5" : "top-2.5 bottom-2.5"
            }`}
          style={{ backgroundColor: config.accentColor }}
        />
      )}

      {renderKawaiiDecor(false)}

      {/* Player Info */}
      {(config.showName || config.showSeason) && (
        <div
          className={`flex items-center gap-3 pl-1.5 pr-4 border-r ${palette.dividerBorder}`}
        >
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-black text-slate-950 shadow-md"
            style={{ backgroundColor: stats.avatarColor }}
          >
            {stats.name.slice(0, 1).toUpperCase()}
          </div>
          <div>
            {config.showName && (
              <div
                className={`font-bold leading-tight ${scale.name} max-w-[160px] truncate`}
              >
                {stats.name}
              </div>
            )}
            <div className="mt-0.5 flex items-center gap-1.5">
              <span
                className="rounded px-1.5 py-0.2 text-[10px] font-bold"
                style={palette.rankBadgeStyle(rankMeta.color)}
              >
                {rankMeta.label}
              </span>
              {config.showSeason && stats.seasonName && (
                <span className={`text-[11px] ${palette.textMuted}`}>
                  {stats.seasonName}{" "}
                  {stats.mode === "tokuoma" ? "特おま" : "1on1"}
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Current Rate */}
      <div
        className={`flex flex-col justify-center ${!(config.showName || config.showSeason) &&
            palette.showAccentBar &&
            config.theme !== "cyber"
            ? "pl-1.5"
            : ""
          }`}
      >
        <span
          className={`${scale.label} font-semibold tracking-wider ${palette.textMuted} uppercase`}
        >
          現在レート
        </span>
        <div className="flex items-center gap-2">
          <span
            style={numFontStyle}
            className={`${scale.rate} font-black leading-none tracking-tight tabular-nums`}
          >
            {animatedRate}
          </span>
          {renderDeltaPopup()}
        </div>
      </div>

      {/* Max Rate */}
      {config.showMaxRate && (
        <div
          className={`flex flex-col justify-center border-l ${palette.dividerBorder} pl-5`}
        >
          <span
            className={`${scale.label} flex items-center gap-1 font-medium ${palette.textMuted}`}
          >
            <Trophy className={`h-3 w-3 ${palette.trophyIcon}`} />
            最高レート
          </span>
          <span
            style={numFontStyle}
            className={`${scale.sub} font-bold tabular-nums ${palette.maxRateText}`}
          >
            {animatedMaxRate}
          </span>
        </div>
      )}

      {/* Record & WinRate */}
      {(config.showRecord || config.showWinRate) && (
        <div
          className={`flex flex-col justify-center border-l ${palette.dividerBorder} pl-5`}
        >
          <span
            className={`${scale.label} flex items-center gap-1 font-medium ${palette.textMuted}`}
          >
            <Swords className={`h-3 w-3 ${palette.swordIcon}`} />
            対戦成績
          </span>
          <div
            style={numFontStyle}
            className={`${scale.sub} font-bold tabular-nums`}
          >
            {config.showRecord && (
              <>
                <span className={palette.winText}>{stats.wins}勝</span>{" "}
                <span className={palette.loseText}>{stats.losses}敗</span>
              </>
            )}
            {config.showWinRate && (
              <span className={`ml-1.5 text-sm ${palette.textMuted}`}>
                {config.showRecord
                  ? `(${stats.winRate}%)`
                  : `${stats.winRate}%`}
              </span>
            )}
          </div>
        </div>
      )}

      {/* Day / Session Diff */}
      {config.showDayDiff && (
        <div className={`border-l ${palette.dividerBorder} pl-5`}>
          {renderDiffBadges()}
        </div>
      )}

      {/* Rank */}
      {config.showRank && stats.rank !== null && (
        <div
          className={`flex flex-col justify-center border-l ${palette.dividerBorder} pl-5`}
        >
          <span
            className={`${scale.label} flex items-center gap-1 font-medium ${palette.textMuted}`}
          >
            <Medal className={`h-3 w-3 ${palette.medalIcon}`} />
            順位
          </span>
          <span
            style={numFontStyle}
            className={`${scale.sub} font-bold tabular-nums`}
          >
            {stats.rank}位
            {stats.rankTotal ? (
              <span className={`ml-1 text-xs font-normal ${palette.textMuted}`}>
                / {stats.rankTotal}
              </span>
            ) : null}
          </span>
        </div>
      )}

      {/* Streak Badge */}
      {config.showStreak && stats.streak > 0 && (
        <div
          className={`flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold ${palette.streakBadge}`}
        >
          <Flame className={`h-4 w-4 ${palette.streakIcon}`} />
          <span>{stats.streak}連勝</span>
        </div>
      )}
    </div>
  );
}
