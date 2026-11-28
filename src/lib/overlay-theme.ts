import type React from "react";
import type { OverlayFontFamily, OverlayTheme } from "@/types/smatch";

export interface ThemeOption {
  value: OverlayTheme;
  label: string;
  desc: string;
  swatchBg: string;
  swatchBorder: string;
}

export const THEME_OPTIONS: ThemeOption[] = [
  {
    value: "glass",
    label: "グラス",
    desc: "半透明すりガラス風",
    swatchBg: "linear-gradient(135deg, #1e293b 0%, #0f172a 100%)",
    swatchBorder: "rgba(255,255,255,0.35)",
  },
  {
    value: "dark",
    label: "ダーク",
    desc: "引き締まった黒ベース",
    swatchBg: "#0f1219",
    swatchBorder: "rgba(255,255,255,0.25)",
  },
  {
    value: "neon",
    label: "ネオン",
    desc: "外光が光るゲーミング風",
    swatchBg: "#080a12",
    swatchBorder: "#38bdf8",
  },
  {
    value: "cyber",
    label: "サイバー",
    desc: "左ライン強調の鋭い枠",
    swatchBg: "linear-gradient(135deg, #0c101c 0%, #141c30 100%)",
    swatchBorder: "#6366f1",
  },
  {
    value: "kawaii",
    label: "かわいい",
    desc: "パステル＆ふわふわ可愛い",
    swatchBg: "linear-gradient(135deg, #ffe4f2 0%, #fdf2f8 100%)",
    swatchBorder: "#f472b6",
  },
  {
    value: "pastel",
    label: "パステル",
    desc: "明るいミルキーホワイト",
    swatchBg: "linear-gradient(135deg, #ffffff 0%, #eef4ff 100%)",
    swatchBorder: "#93c5fd",
  },
  {
    value: "pop",
    label: "ポップ",
    desc: "コミック風の太枠＆影",
    swatchBg: "#fffcf0",
    swatchBorder: "#18181b",
  },
  {
    value: "retro",
    label: "レトロ",
    desc: "8bitゲームウィンドウ風",
    swatchBg: "#0b1028",
    swatchBorder: "#f8fafc",
  },
  {
    value: "japanese",
    label: "和風",
    desc: "漆黒×金彩の和モダン",
    swatchBg: "linear-gradient(135deg, #180f14 0%, #2b151c 100%)",
    swatchBorder: "#d9ae59",
  },
  {
    value: "aurora",
    label: "オーロラ",
    desc: "幻想的な発光グラデ",
    swatchBg: "linear-gradient(135deg, #1e1b4b 0%, #3b0764 55%, #0f766e 100%)",
    swatchBorder: "#a855f7",
  },
  {
    value: "minimal",
    label: "ミニマル",
    desc: "背景なしの文字影のみ",
    swatchBg: "repeating-linear-gradient(45deg, #1e293b 0 4px, #0f172a 4px 8px)",
    swatchBorder: "rgba(255,255,255,0.2)",
  },
  {
    value: "custom",
    label: "カスタム",
    desc: "アクセント色グラデ",
    swatchBg: "linear-gradient(135deg, #1d4ed8 0%, #0a0c12 100%)",
    swatchBorder: "#60a5fa",
  },
];

export interface FontFamilyOption {
  value: OverlayFontFamily;
  label: string;
  desc: string;
  baseFont: string;
  numFont: string;
  isSingleWeight?: boolean;
}

export const FONT_FAMILY_OPTIONS: FontFamilyOption[] = [
  {
    value: "default",
    label: "標準",
    desc: "クセのない標準ゴシック",
    baseFont: "var(--font-noto-sans-jp), var(--font-geist-sans), sans-serif",
    numFont: "var(--font-geist-mono), monospace",
  },
  {
    value: "rounded",
    label: "丸ゴシック",
    desc: "やさしい丸文字（かわいい系に◎）",
    baseFont: "var(--font-zen-maru-gothic), var(--font-noto-sans-jp), sans-serif",
    numFont: "var(--font-zen-maru-gothic), var(--font-noto-sans-jp), sans-serif",
  },
  {
    value: "mplus",
    label: "M PLUS 丸",
    desc: "くっきり読みやすい丸文字",
    baseFont: "var(--font-m-plus-rounded), var(--font-noto-sans-jp), sans-serif",
    numFont: "var(--font-m-plus-rounded), var(--font-noto-sans-jp), sans-serif",
  },
  {
    value: "pop",
    label: "ポップ体",
    desc: "元気でかわいい極太ポップ",
    baseFont: "var(--font-mochiy-pop), var(--font-noto-sans-jp), sans-serif",
    numFont: "var(--font-mochiy-pop), var(--font-noto-sans-jp), sans-serif",
    isSingleWeight: true,
  },
  {
    value: "dot",
    label: "ドット (8bit)",
    desc: "レトロゲーム風のピクセル文字",
    baseFont: "var(--font-dotgothic16), var(--font-noto-sans-jp), monospace",
    numFont: "var(--font-dotgothic16), var(--font-noto-sans-jp), monospace",
    isSingleWeight: true,
  },
  {
    value: "serif",
    label: "明朝体",
    desc: "上品・和風テイストに最適",
    baseFont: "var(--font-noto-serif-jp), serif",
    numFont: "var(--font-noto-serif-jp), serif",
  },
  {
    value: "impact",
    label: "極太",
    desc: "視認性抜群のインパクト書体",
    baseFont: "var(--font-dela-gothic), var(--font-noto-sans-jp), sans-serif",
    numFont: "var(--font-dela-gothic), var(--font-noto-sans-jp), sans-serif",
    isSingleWeight: true,
  },
  {
    value: "cyber",
    label: "サイバー",
    desc: "近未来的デジタル数字",
    baseFont: "var(--font-orbitron), var(--font-noto-sans-jp), sans-serif",
    numFont: "var(--font-orbitron), var(--font-geist-mono), monospace",
  },
  {
    value: "hand",
    label: "手書き風",
    desc: "親しみやすいマジックペン書体",
    baseFont: "var(--font-yusei-magic), var(--font-noto-sans-jp), sans-serif",
    numFont: "var(--font-yusei-magic), var(--font-noto-sans-jp), sans-serif",
    isSingleWeight: true,
  },
];

export function getFontFamilyVars(fontFamily: OverlayFontFamily): {
  baseFont: string;
  numFont: string;
  isSingleWeight: boolean;
} {
  const found =
    FONT_FAMILY_OPTIONS.find((f) => f.value === fontFamily) ??
    FONT_FAMILY_OPTIONS[0];
  return {
    baseFont: found.baseFont,
    numFont: found.numFont,
    isSingleWeight: Boolean(found.isSingleWeight),
  };
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace("#", "");
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) {
    return { r: 59, g: 130, b: 246 };
  }
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return { r, g, b };
}

export interface ThemePalette {
  isLight: boolean;
  containerRadius: string;
  compactRadius: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  textSubtle: string;
  dividerBorder: string;
  cellSurface: string;
  winText: string;
  loseText: string;
  sessionPosText: string;
  sessionNegText: string;
  maxRateText: string;
  streakBadge: string;
  streakIcon: string;
  trophyIcon: string;
  swordIcon: string;
  medalIcon: string;
  rankBadgeStyle: (rankColor: string) => React.CSSProperties;
  showKawaiiDecor: boolean;
  showAccentBar: boolean;
}

export function getThemeVisuals(
  theme: OverlayTheme,
  accentColor: string,
  bgOpacity: number
): {
  containerStyle: React.CSSProperties;
  palette: ThemePalette;
} {
  const rgb = hexToRgb(accentColor);
  const alpha = Math.max(0, Math.min(1, bgOpacity / 100));
  const accentRgba = (a: number) => `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${a})`;
  const blendWhite = (mix: number, a: number) => {
    const r = Math.round(255 * (1 - mix) + rgb.r * mix);
    const g = Math.round(250 * (1 - mix) + rgb.g * mix);
    const b = Math.round(253 * (1 - mix) + rgb.b * mix);
    return `rgba(${r}, ${g}, ${b}, ${a})`;
  };

  let containerStyle: React.CSSProperties;
  switch (theme) {
    case "minimal":
      containerStyle = {
        backgroundColor: `rgba(10, 12, 18, ${alpha * 0.25})`,
        border: "1px solid transparent",
        textShadow: "0 2px 6px rgba(0, 0, 0, 0.9), 0 0 2px rgba(0,0,0,0.9)",
      };
      break;
    case "neon":
      containerStyle = {
        backgroundColor: `rgba(8, 10, 18, ${alpha})`,
        border: `1.5px solid ${accentRgba(0.85)}`,
        boxShadow: `0 0 18px ${accentRgba(0.35)}, inset 0 0 14px ${accentRgba(0.12)}`,
      };
      break;
    case "cyber":
      containerStyle = {
        background: `linear-gradient(135deg, rgba(12, 16, 28, ${alpha}) 0%, rgba(20, 28, 48, ${alpha}) 100%)`,
        borderLeft: `4px solid ${accentColor}`,
        borderTop: `1px solid ${accentRgba(0.35)}`,
        borderRight: "1px solid rgba(255,255,255,0.1)",
        borderBottom: "1px solid rgba(255,255,255,0.1)",
        boxShadow: "0 8px 24px rgba(0, 0, 0, 0.45)",
      };
      break;
    case "glass":
      containerStyle = {
        background: `linear-gradient(135deg, rgba(18, 22, 34, ${alpha}) 0%, rgba(12, 14, 24, ${Math.min(1, alpha * 0.92)}) 100%)`,
        backdropFilter: alpha > 0.05 ? "blur(12px)" : undefined,
        WebkitBackdropFilter: alpha > 0.05 ? "blur(12px)" : undefined,
        border: "1px solid rgba(255, 255, 255, 0.16)",
        boxShadow:
          "0 10px 30px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.12)",
      };
      break;
    case "custom":
      containerStyle = {
        background: `linear-gradient(135deg, rgba(${Math.round(rgb.r * 0.22)}, ${Math.round(rgb.g * 0.22)}, ${Math.round(rgb.b * 0.22)}, ${alpha}) 0%, rgba(10, 12, 18, ${alpha}) 100%)`,
        border: `1.5px solid ${accentRgba(0.6)}`,
        boxShadow: "0 8px 24px rgba(0, 0, 0, 0.45)",
      };
      break;
    case "kawaii":
      containerStyle = {
        background: `linear-gradient(135deg, ${blendWhite(0.12, alpha)} 0%, ${blendWhite(0.22, Math.min(1, alpha * 0.96))} 100%)`,
        backdropFilter: alpha > 0.05 ? "blur(10px)" : undefined,
        WebkitBackdropFilter: alpha > 0.05 ? "blur(10px)" : undefined,
        border: `2.5px solid ${accentRgba(0.55)}`,
        boxShadow: `0 8px 24px ${accentRgba(0.24)}, 0 2px 0 ${accentRgba(0.35)}, inset 0 2px 0 rgba(255, 255, 255, 0.9)`,
      };
      break;
    case "pastel":
      containerStyle = {
        background: `linear-gradient(135deg, rgba(255, 255, 255, ${alpha}) 0%, rgba(244, 248, 255, ${Math.min(1, alpha * 0.96)}) 100%)`,
        backdropFilter: alpha > 0.05 ? "blur(12px)" : undefined,
        WebkitBackdropFilter: alpha > 0.05 ? "blur(12px)" : undefined,
        border: `1.5px solid ${accentRgba(0.45)}`,
        boxShadow:
          "0 10px 26px rgba(15, 23, 42, 0.14), inset 0 1px 0 rgba(255, 255, 255, 0.9)",
      };
      break;
    case "pop":
      containerStyle = {
        backgroundColor: `rgba(255, 252, 240, ${alpha})`,
        border: "3px solid #18181b",
        boxShadow: `5px 5px 0px ${accentColor}`,
      };
      break;
    case "retro":
      containerStyle = {
        backgroundColor: `rgba(11, 16, 40, ${alpha})`,
        border: "3px solid #f8fafc",
        boxShadow: `0 0 0 3px #0b1028, 0 0 0 5px ${accentColor}, 0 8px 20px rgba(0, 0, 0, 0.55)`,
      };
      break;
    case "japanese":
      containerStyle = {
        background: `linear-gradient(135deg, rgba(24, 15, 20, ${alpha}) 0%, rgba(40, 20, 26, ${alpha}) 100%)`,
        border: "1.5px solid rgba(217, 174, 89, 0.72)",
        boxShadow: `inset 0 0 0 3px rgba(217, 174, 89, 0.16), 0 8px 24px rgba(0, 0, 0, 0.55), 0 0 18px ${accentRgba(0.18)}`,
      };
      break;
    case "aurora":
      containerStyle = {
        background: `linear-gradient(135deg, rgba(${Math.round(rgb.r * 0.25 + 16)}, ${Math.round(rgb.g * 0.25 + 20)}, ${Math.round(rgb.b * 0.35 + 48)}, ${alpha}) 0%, rgba(46, 16, 78, ${alpha}) 55%, rgba(13, 62, 74, ${alpha}) 100%)`,
        backdropFilter: alpha > 0.05 ? "blur(14px)" : undefined,
        WebkitBackdropFilter: alpha > 0.05 ? "blur(14px)" : undefined,
        border: `1.5px solid ${accentRgba(0.55)}`,
        boxShadow: `0 10px 30px ${accentRgba(0.26)}, inset 0 1px 0 rgba(255, 255, 255, 0.22)`,
      };
      break;
    case "dark":
    default:
      containerStyle = {
        backgroundColor: `rgba(15, 18, 25, ${alpha})`,
        border: "1px solid rgba(255, 255, 255, 0.12)",
        boxShadow: "0 8px 24px rgba(0, 0, 0, 0.45)",
      };
      break;
  }

  if (theme === "kawaii") {
    return {
      containerStyle,
      palette: {
        isLight: true,
        containerRadius: "rounded-3xl",
        compactRadius: "rounded-full",
        textPrimary: "text-[#4a2040]",
        textSecondary: "text-[#6b345c]",
        textMuted: "text-[#8a5178]",
        textSubtle: "text-[#ad789c]",
        dividerBorder: "border-pink-300/60",
        cellSurface: "bg-white/75 border border-pink-200/70",
        winText: "text-emerald-600",
        loseText: "text-rose-500",
        sessionPosText: "text-sky-600",
        sessionNegText: "text-amber-600",
        maxRateText: "text-[#b45309]",
        streakBadge: "bg-pink-500/15 text-pink-700 border border-pink-400/50",
        streakIcon: "text-pink-500",
        trophyIcon: "text-amber-500",
        swordIcon: "text-pink-500",
        medalIcon: "text-amber-500",
        rankBadgeStyle: (rankColor) => ({
          backgroundColor: "rgba(74, 32, 64, 0.88)",
          color: rankColor,
          border: `1px solid ${rankColor}88`,
        }),
        showKawaiiDecor: true,
        showAccentBar: true,
      },
    };
  }

  if (theme === "pastel") {
    return {
      containerStyle,
      palette: {
        isLight: true,
        containerRadius: "rounded-2xl",
        compactRadius: "rounded-xl",
        textPrimary: "text-slate-800",
        textSecondary: "text-slate-700",
        textMuted: "text-slate-500",
        textSubtle: "text-slate-400",
        dividerBorder: "border-slate-300/70",
        cellSurface: "bg-slate-900/[0.04] border border-slate-200/80",
        winText: "text-emerald-600",
        loseText: "text-rose-600",
        sessionPosText: "text-sky-600",
        sessionNegText: "text-amber-600",
        maxRateText: "text-amber-700",
        streakBadge: "bg-amber-500/15 text-amber-700 border border-amber-400/50",
        streakIcon: "text-amber-500",
        trophyIcon: "text-amber-500",
        swordIcon: "text-sky-500",
        medalIcon: "text-amber-500",
        rankBadgeStyle: (rankColor) => ({
          backgroundColor: "rgba(24, 24, 34, 0.88)",
          color: rankColor,
          border: `1px solid ${rankColor}88`,
        }),
        showKawaiiDecor: false,
        showAccentBar: true,
      },
    };
  }

  if (theme === "pop") {
    return {
      containerStyle,
      palette: {
        isLight: true,
        containerRadius: "rounded-xl",
        compactRadius: "rounded-xl",
        textPrimary: "text-zinc-900",
        textSecondary: "text-zinc-800",
        textMuted: "text-zinc-600",
        textSubtle: "text-zinc-400",
        dividerBorder: "border-zinc-900/20",
        cellSurface: "bg-amber-100/60 border-2 border-zinc-900/20",
        winText: "text-emerald-700",
        loseText: "text-rose-600",
        sessionPosText: "text-blue-600",
        sessionNegText: "text-orange-600",
        maxRateText: "text-amber-700",
        streakBadge: "bg-amber-300/80 text-zinc-900 border-2 border-zinc-900",
        streakIcon: "text-orange-600",
        trophyIcon: "text-amber-600",
        swordIcon: "text-blue-600",
        medalIcon: "text-amber-600",
        rankBadgeStyle: (rankColor) => ({
          backgroundColor: "#18181b",
          color: rankColor,
          border: `1.5px solid ${rankColor}`,
        }),
        showKawaiiDecor: false,
        showAccentBar: true,
      },
    };
  }

  // Dark family themes (dark, glass, neon, cyber, minimal, custom, retro, japanese, aurora)
  const containerRadius =
    theme === "retro"
      ? "rounded-none"
      : theme === "japanese"
      ? "rounded-md"
      : "rounded-2xl";
  const compactRadius =
    theme === "retro"
      ? "rounded-none"
      : theme === "japanese"
      ? "rounded-md"
      : "rounded-xl";

  return {
    containerStyle,
    palette: {
      isLight: false,
      containerRadius,
      compactRadius,
      textPrimary: theme === "japanese" ? "text-[#faf3e0]" : "text-white",
      textSecondary: theme === "japanese" ? "text-[#f3e5c3]" : "text-white/85",
      textMuted: theme === "japanese" ? "text-[#d9c59a]/80" : "text-white/60",
      textSubtle: theme === "japanese" ? "text-[#d9c59a]/45" : "text-white/35",
      dividerBorder:
        theme === "japanese" ? "border-amber-200/20" : "border-white/15",
      cellSurface:
        theme === "japanese" ? "bg-amber-200/[0.06]" : "bg-white/5",
      winText: "text-emerald-400",
      loseText: "text-rose-400",
      sessionPosText: "text-sky-300",
      sessionNegText: "text-amber-300",
      maxRateText: "text-amber-100",
      streakBadge:
        "bg-amber-500/20 text-amber-300 border border-amber-400/35",
      streakIcon: "text-amber-400",
      trophyIcon: "text-amber-400",
      swordIcon: "text-sky-400",
      medalIcon: "text-yellow-300",
      rankBadgeStyle: (rankColor) => ({
        backgroundColor: `${rankColor}22`,
        color: rankColor,
        border: `1px solid ${rankColor}55`,
      }),
      showKawaiiDecor: false,
      showAccentBar: theme !== "retro" && theme !== "minimal",
    },
  };
}
