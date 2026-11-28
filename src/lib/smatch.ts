import type {
  DiffMode,
  OverlayConfig,
  OverlayFontFamily,
  OverlayFontSize,
  OverlayLayout,
  OverlayTheme,
  PlayerStats,
  RateMode,
} from "@/types/smatch";

export const VALID_USER_ID_REGEX = /^[1-9]\d{0,9}$/;

export function isValidUserId(id: string): boolean {
  return VALID_USER_ID_REGEX.test(id);
}

export const SAMPLE_PLAYER_STATS: PlayerStats = {
  userId: "",
  name: "Sample Player",
  mainFighter: null,
  avatarColor: "#3b82f6",
  seasonName: "Season Sample",
  mode: "1on1",
  rate: 1850,
  maxRate: 1920,
  wins: 42,
  losses: 28,
  winRate: 60,
  streak: 3,
  rank: 120,
  rankTotal: 5000,
  dayDiff: 32,
  title: "diamond",
  hasData: true,
  fetchedAt: 0,
};

export const DEFAULT_OVERLAY_CONFIG: OverlayConfig = {
  userId: "",
  mode: "1on1",
  interval: 180,
  theme: "glass",
  layout: "horizontal",
  accentColor: "#3b82f6",
  bgOpacity: 85,
  fontSize: "md",
  fontFamily: "default",
  diffMode: "both",
  showName: true,
  showSeason: true,
  showMaxRate: true,
  showRecord: true,
  showWinRate: true,
  showStreak: true,
  showDayDiff: true,
  showRank: true,
  enableAnimation: true,
};

export interface RankMeta {
  label: string;
  color: string;
  glow: string;
}

export const RANK_META: Record<string, RankMeta> = {
  top: { label: "頂", color: "#fbbf24", glow: "rgba(251, 191, 36, 0.45)" },
  legend: { label: "伝説", color: "#f43f5e", glow: "rgba(244, 63, 94, 0.45)" },
  master: { label: "達人", color: "#c084fc", glow: "rgba(192, 132, 252, 0.4)" },
  diamond: { label: "ダイヤ", color: "#38bdf8", glow: "rgba(56, 189, 248, 0.4)" },
  platinum: { label: "プラチナ", color: "#2dd4bf", glow: "rgba(45, 212, 191, 0.35)" },
  gold: { label: "ゴールド", color: "#facc15", glow: "rgba(250, 204, 21, 0.35)" },
  silver: { label: "シルバー", color: "#cbd5e1", glow: "rgba(203, 213, 225, 0.25)" },
  bronze: { label: "ブロンズ", color: "#d97706", glow: "rgba(217, 119, 6, 0.25)" },
};

export function getRankMeta(title: string | null | undefined): RankMeta {
  if (!title) return RANK_META.bronze;
  const key = title.toLowerCase();
  if (Object.hasOwn(RANK_META, key)) {
    return RANK_META[key];
  }
  return {
    label: title.slice(0, 16).toUpperCase(),
    color: "#94a3b8",
    glow: "rgba(148, 163, 184, 0.25)",
  };
}

/**
 * スマッチのユーザーURLまたは数値ID文字列からユーザーIDを抽出する。
 * 例: "https://smatch-jp.com/user/1234/" -> "1234"
 *     "1234" -> "1234"
 */
export function extractUserId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  let rawDigits: string | null = null;
  if (/^\d+$/.test(trimmed)) {
    rawDigits = trimmed;
  } else {
    const match =
      trimmed.match(/smatch-jp\.com\/user\/(\d+)/i) ??
      trimmed.match(/\/user\/(\d+)/i);
    if (match && match[1]) {
      rawDigits = match[1];
    }
  }

  if (!rawDigits) return null;
  const normalized = rawDigits.replace(/^0+/, "");
  return isValidUserId(normalized) ? normalized : null;
}

function parseBool(value: string | null | undefined, fallback: boolean): boolean {
  if (value === "1" || value === "true") return true;
  if (value === "0" || value === "false") return false;
  return fallback;
}

function clampNumber(val: string | null | undefined, min: number, max: number, fallback: number): number {
  if (!val) return fallback;
  const num = Number(val);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, Math.round(num)));
}

/**
 * HEXカラー文字列 (#RGB または #RRGGBB、#なしも可) を正規化して "#rrggbb" 形式で返す。
 * 無効な場合は null を返す。
 */
export function normalizeHexColor(input: string): string | null {
  const trimmed = input.trim().replace(/^#/, "");
  if (/^[0-9a-fA-F]{3}$/.test(trimmed)) {
    const expanded = trimmed
      .split("")
      .map((ch) => ch + ch)
      .join("");
    return `#${expanded.toLowerCase()}`;
  }
  if (/^[0-9a-fA-F]{6}$/.test(trimmed)) {
    return `#${trimmed.toLowerCase()}`;
  }
  return null;
}

const VALID_THEMES: OverlayTheme[] = [
  "dark",
  "glass",
  "neon",
  "cyber",
  "minimal",
  "custom",
  "kawaii",
  "pastel",
  "pop",
  "retro",
  "japanese",
  "aurora",
];
const VALID_LAYOUTS: OverlayLayout[] = ["horizontal", "card", "compact"];
const VALID_FONTS: OverlayFontSize[] = ["sm", "md", "lg", "xl"];
const VALID_FONT_FAMILIES: OverlayFontFamily[] = [
  "default",
  "rounded",
  "mplus",
  "pop",
  "dot",
  "serif",
  "impact",
  "cyber",
  "hand",
];
const VALID_MODES: RateMode[] = ["1on1", "tokuoma"];
const VALID_DIFF_MODES: DiffMode[] = ["day", "session", "both"];

export function parseOverlayConfig(
  params: URLSearchParams | Record<string, string | string[] | undefined>
): OverlayConfig {
  const get = (key: string): string | undefined => {
    if (params instanceof URLSearchParams) {
      return params.get(key) ?? undefined;
    }
    const v = params[key];
    return Array.isArray(v) ? v[0] : v;
  };

  const rawUid = get("uid") ?? get("userId") ?? "";
  const userId = extractUserId(rawUid) ?? "";

  const rawMode = get("mode") as RateMode | undefined;
  const mode = rawMode && VALID_MODES.includes(rawMode) ? rawMode : DEFAULT_OVERLAY_CONFIG.mode;

  const rawTheme = get("theme") as OverlayTheme | undefined;
  const theme = rawTheme && VALID_THEMES.includes(rawTheme) ? rawTheme : DEFAULT_OVERLAY_CONFIG.theme;

  const rawLayout = get("layout") as OverlayLayout | undefined;
  const layout = rawLayout && VALID_LAYOUTS.includes(rawLayout) ? rawLayout : DEFAULT_OVERLAY_CONFIG.layout;

  const rawFont = get("font") as OverlayFontSize | undefined;
  const fontSize = rawFont && VALID_FONTS.includes(rawFont) ? rawFont : DEFAULT_OVERLAY_CONFIG.fontSize;

  const rawFontFamily = (get("ff") ?? get("fontFamily")) as OverlayFontFamily | undefined;
  const fontFamily =
    rawFontFamily && VALID_FONT_FAMILIES.includes(rawFontFamily)
      ? rawFontFamily
      : DEFAULT_OVERLAY_CONFIG.fontFamily;

  const rawDiff = get("diff") as DiffMode | undefined;
  const diffMode = rawDiff && VALID_DIFF_MODES.includes(rawDiff) ? rawDiff : DEFAULT_OVERLAY_CONFIG.diffMode;

  const rawAccent = get("accent");
  const accentColor =
    (rawAccent ? normalizeHexColor(rawAccent) : null) ?? DEFAULT_OVERLAY_CONFIG.accentColor;

  return {
    userId,
    mode,
    interval: clampNumber(get("interval"), 60, 600, DEFAULT_OVERLAY_CONFIG.interval),
    theme,
    layout,
    accentColor,
    bgOpacity: clampNumber(get("opacity"), 0, 100, DEFAULT_OVERLAY_CONFIG.bgOpacity),
    fontSize,
    fontFamily,
    diffMode,
    showName: parseBool(get("name"), DEFAULT_OVERLAY_CONFIG.showName),
    showSeason: parseBool(get("season"), DEFAULT_OVERLAY_CONFIG.showSeason),
    showMaxRate: parseBool(get("max"), DEFAULT_OVERLAY_CONFIG.showMaxRate),
    showRecord: parseBool(get("rec"), DEFAULT_OVERLAY_CONFIG.showRecord),
    showWinRate: parseBool(get("wr"), DEFAULT_OVERLAY_CONFIG.showWinRate),
    showStreak: parseBool(get("streak"), DEFAULT_OVERLAY_CONFIG.showStreak),
    showDayDiff: parseBool(get("daydiff"), DEFAULT_OVERLAY_CONFIG.showDayDiff),
    showRank: parseBool(get("rank"), DEFAULT_OVERLAY_CONFIG.showRank),
    enableAnimation: parseBool(get("anim"), DEFAULT_OVERLAY_CONFIG.enableAnimation),
  };
}

export function serializeOverlayConfig(config: OverlayConfig): string {
  const sp = new URLSearchParams();
  sp.set("uid", config.userId);
  sp.set("mode", config.mode);
  sp.set("interval", String(config.interval));
  sp.set("theme", config.theme);
  sp.set("layout", config.layout);
  sp.set("accent", config.accentColor);
  sp.set("opacity", String(config.bgOpacity));
  sp.set("font", config.fontSize);
  sp.set("ff", config.fontFamily);
  sp.set("diff", config.diffMode);
  sp.set("name", config.showName ? "1" : "0");
  sp.set("season", config.showSeason ? "1" : "0");
  sp.set("max", config.showMaxRate ? "1" : "0");
  sp.set("rec", config.showRecord ? "1" : "0");
  sp.set("wr", config.showWinRate ? "1" : "0");
  sp.set("streak", config.showStreak ? "1" : "0");
  sp.set("daydiff", config.showDayDiff ? "1" : "0");
  sp.set("rank", config.showRank ? "1" : "0");
  sp.set("anim", config.enableAnimation ? "1" : "0");
  return sp.toString();
}

export function getRecommendedObsSize(layout: OverlayLayout): { width: number; height: number } {
  switch (layout) {
    case "horizontal":
      return { width: 880, height: 150 };
    case "card":
      return { width: 420, height: 300 };
    case "compact":
      return { width: 480, height: 110 };
  }
}
