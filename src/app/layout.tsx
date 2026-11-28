import type { Metadata } from "next";
import {
  Dela_Gothic_One,
  DotGothic16,
  Geist,
  Geist_Mono,
  M_PLUS_Rounded_1c,
  Mochiy_Pop_One,
  Noto_Sans_JP,
  Noto_Serif_JP,
  Orbitron,
  Yusei_Magic,
  Zen_Maru_Gothic,
} from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const notoSansJp = Noto_Sans_JP({
  variable: "--font-noto-sans-jp",
  subsets: ["latin"],
  weight: ["400", "500", "700", "900"],
});

const zenMaruGothic = Zen_Maru_Gothic({
  variable: "--font-zen-maru-gothic",
  subsets: ["latin"],
  weight: ["400", "500", "700", "900"],
  preload: false,
  display: "swap",
});

const mPlusRounded = M_PLUS_Rounded_1c({
  variable: "--font-m-plus-rounded",
  subsets: ["latin"],
  weight: ["400", "500", "700", "800", "900"],
  preload: false,
  display: "swap",
});

const mochiyPopOne = Mochiy_Pop_One({
  variable: "--font-mochiy-pop",
  subsets: ["latin"],
  weight: "400",
  preload: false,
  display: "swap",
});

const dotGothic16 = DotGothic16({
  variable: "--font-dotgothic16",
  subsets: ["latin"],
  weight: "400",
  preload: false,
  display: "swap",
});

const notoSerifJp = Noto_Serif_JP({
  variable: "--font-noto-serif-jp",
  subsets: ["latin"],
  weight: ["400", "500", "700", "900"],
  preload: false,
  display: "swap",
});

const delaGothicOne = Dela_Gothic_One({
  variable: "--font-dela-gothic",
  subsets: ["latin"],
  weight: "400",
  preload: false,
  display: "swap",
});

const orbitron = Orbitron({
  variable: "--font-orbitron",
  subsets: ["latin"],
  weight: ["500", "700", "900"],
  preload: false,
  display: "swap",
});

const yuseiMagic = Yusei_Magic({
  variable: "--font-yusei-magic",
  subsets: ["latin"],
  weight: "400",
  preload: false,
  display: "swap",
});

export const metadata: Metadata = {
  title: "Smatch OBS Rate Overlay | スマッチ レート自動更新オーバーレイ",
  description:
    "スマッチ (smatch-jp.com) の現在レート・最高レート・対戦成績を自動取得し、OBS Studio の配信画面にリアルタイム表示するオーバーレイツール。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const fontVariables = [
    geistSans.variable,
    geistMono.variable,
    notoSansJp.variable,
    zenMaruGothic.variable,
    mPlusRounded.variable,
    mochiyPopOne.variable,
    dotGothic16.variable,
    notoSerifJp.variable,
    delaGothicOne.variable,
    orbitron.variable,
    yuseiMagic.variable,
  ].join(" ");

  return (
    <html
      lang="ja"
      className={`${fontVariables} h-full antialiased`}
    >
      <body className="min-h-full bg-transparent font-sans">{children}</body>
    </html>
  );
}
