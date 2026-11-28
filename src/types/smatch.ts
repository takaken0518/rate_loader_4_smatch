export type RateMode = "1on1" | "tokuoma";

export type OverlayTheme =
  | "dark"
  | "glass"
  | "neon"
  | "cyber"
  | "minimal"
  | "custom"
  | "kawaii"
  | "pastel"
  | "pop"
  | "retro"
  | "japanese"
  | "aurora";

export type OverlayLayout = "horizontal" | "card" | "compact";

export type OverlayFontSize = "sm" | "md" | "lg" | "xl";

export type OverlayFontFamily =
  | "default"
  | "rounded"
  | "mplus"
  | "pop"
  | "dot"
  | "serif"
  | "impact"
  | "cyber"
  | "hand";

export type DiffMode = "day" | "session" | "both";

export interface SmatchRatingRaw {
  title: string | null;
  rate: number;
  max_rate: number | null;
  wins: number;
  losses: number;
  streak: number;
  rank: number | null;
  rank_total: number | null;
  day_diff: number;
  best_all?: number | null;
}

export interface SmatchUserRaw {
  id: number;
  name: string;
  main_fighter: string | null;
  avatar_color: string;
  avatar_key: string;
}

export interface SmatchSeasonRaw {
  id: number;
  name: string;
  kind?: string;
}

export interface SmatchUserApiResponse {
  user: SmatchUserRaw;
  season: SmatchSeasonRaw | null;
  rating: SmatchRatingRaw | null;
  tokuoma: SmatchRatingRaw | null;
}

export interface PlayerStats {
  userId: string;
  name: string;
  mainFighter: string | null;
  avatarColor: string;
  seasonName: string;
  mode: RateMode;
  rate: number;
  maxRate: number;
  wins: number;
  losses: number;
  winRate: number;
  streak: number;
  rank: number | null;
  rankTotal: number | null;
  dayDiff: number;
  title: string;
  hasData: boolean;
  fetchedAt: number;
}

export interface OverlayConfig {
  userId: string;
  mode: RateMode;
  interval: number;
  theme: OverlayTheme;
  layout: OverlayLayout;
  accentColor: string;
  bgOpacity: number;
  fontSize: OverlayFontSize;
  fontFamily: OverlayFontFamily;
  diffMode: DiffMode;
  showName: boolean;
  showSeason: boolean;
  showMaxRate: boolean;
  showRecord: boolean;
  showWinRate: boolean;
  showStreak: boolean;
  showDayDiff: boolean;
  showRank: boolean;
  enableAnimation: boolean;
}
