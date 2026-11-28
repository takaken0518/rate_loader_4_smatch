export interface AffiliateBannerItem {
  /** 管理用のユニークID */
  id: string;
  /** バナーの説明 / 画像の alt テキスト */
  alt: string;
  /** ASP から発行されたアフィリエイトリンク URL */
  href: string;
  /** PC向けバナー画像 URL（推奨: 728x90 / 468x60 など横長） */
  imageUrl: string;
  /** スマホ向けバナー画像 URL（任意。例: 320x50 / 300x250） */
  mobileImageUrl?: string;
  /** A8.net やもしもアフィリエイト等の 1x1 インプレッション計測用画像 URL（任意） */
  trackingPixelUrl?: string;
  /** 画像の標準幅（任意） */
  width?: number;
  /** 画像の標準高さ（任意） */
  height?: number;
  /** false にすると一時的に非表示にできます（デフォルト: true） */
  enabled?: boolean;
}

export type AffiliateLinkVariant = "amazon" | "rakuten" | "primary" | "default";

export interface AffiliateProductLink {
  /** ボタンに表示するラベル（例: "Amazonで見る", "楽天で見る"） */
  label: string;
  /** アフィリエイトリンク URL */
  href: string;
  /** ボタンの色味 */
  variant?: AffiliateLinkVariant;
  /** 1x1 インプレッション計測用画像 URL（任意） */
  trackingPixelUrl?: string;
}

export interface AffiliateProductItem {
  /** 管理用のユニークID */
  id: string;
  /** カテゴリバッジ（例: "キャプチャーボード", "配信マイク"） */
  badge?: string;
  /** 商品・サービス名 */
  title: string;
  /** 簡潔な紹介文 */
  description: string;
  /** 商品サムネイル画像 URL（任意） */
  imageUrl?: string;
  /** 1つ以上のアフィリエイトリンク */
  links: AffiliateProductLink[];
  /** false にすると一時的に非表示にできます（デフォルト: true） */
  enabled?: boolean;
}

/**
 * 規約に基づく表記設定
 * Amazon アソシエイトに参加している場合は isAmazonAssociate を true にしてください。
 * フッターおよびプライバシーポリシーに「Amazonのアソシエイトとして〜」の文言が自動表示されます。
 */
export const AFFILIATE_DISCLOSURE = {
  isAmazonAssociate: false,
} as const;

/**
 * 横長アフィリエイトバナー一覧（A8.net / もしもアフィリエイト / バリューコマース 等）
 * 複数登録するとページ読み込みごとにランダムで1件表示されます。
 *
 * 【設定例】ASPの管理画面で発行されたHTMLタグから URL 部分を抜き出して設定してください。
 * 例: <a href="https://px.a8.net/svt/ejp?a8mat=..." ...><img src="https://www20.a8.net/svt/bgt?aid=..." ...></a>
 *     <img src="https://www10.a8.net/0.gif?a8mat=..." width="1" height="1" ...>
 */
export const AFFILIATE_BANNERS: AffiliateBannerItem[] = [
  {
    id: "a8-mdl-300x250",
    alt: "MDL ゲーミングPC",
    href: "https://px.a8.net/svt/ejp?a8mat=4BGVYA+BNQM9E+5HXK+5YZ75",
    imageUrl:
      "https://www24.a8.net/svt/bgt?aid=261128386705&wid=001&eno=01&mid=s00000025652001003000&mc=1",
    trackingPixelUrl:
      "https://www13.a8.net/0.gif?a8mat=4BGVYA+BNQM9E+5HXK+5YZ75",
    width: 300,
    height: 250,
    enabled: true,
  },
];

/**
 * おすすめ配信機材・サービス紹介カード一覧（Amazon / 楽天 / ASPテキストリンク等）
 * ダッシュボード下部のバナー枠内にカード形式で表示されます。
 */
export const AFFILIATE_PRODUCTS: AffiliateProductItem[] = [
  // テキストリンク版（バナーと重複表示にならないようコメントアウトしています。必要に応じて有効化してください）
  // {
  //   id: "a8-mdl-text",
  //   badge: "ゲーミングPC",
  //   title: "MDL",
  //   description: "配信やゲームプレイにおすすめのBTOゲーミングPC",
  //   links: [
  //     {
  //       label: "MDL",
  //       href: "https://px.a8.net/svt/ejp?a8mat=4BGVYA+BNQM9E+5HXK+5YJRM",
  //       variant: "primary",
  //       trackingPixelUrl:
  //         "https://www19.a8.net/0.gif?a8mat=4BGVYA+BNQM9E+5HXK+5YJRM",
  //     },
  //   ],
  //   enabled: true,
  // },
];

/**
 * http: / https: スキームの安全なURLのみ許可する
 */
export function isSafeHttpUrl(url: string | undefined): url is string {
  if (!url) return false;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}
