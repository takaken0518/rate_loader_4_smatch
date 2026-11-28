/**
 * Google AdSense 設定モジュール
 * 環境変数 NEXT_PUBLIC_ADSENSE_CLIENT / NEXT_PUBLIC_ADSENSE_SLOT を設定するだけで有効化されます。
 */

/**
 * パブリッシャーID (ca-pub-xxxxxxxxxxxxxxxx) を正規化する
 */
export function normalizeAdSenseClientId(raw: string | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  const match = /^(?:ca-)?(pub-\d{10,20})$/i.exec(trimmed);
  if (!match) return null;
  return `ca-${match[1].toLowerCase()}`;
}

/**
 * 広告ユニットID (数字スロットID) を正規化する
 */
export function normalizeAdSenseSlotId(raw: string | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!/^\d{6,20}$/.test(trimmed)) return null;
  return trimmed;
}

/**
 * ads.txt 用のパブリッシャーID (pub-xxxxxxxxxxxxxxxx) を抽出する
 */
export function extractAdSensePublisherId(clientId: string | null): string | null {
  if (!clientId) return null;
  return clientId.replace(/^ca-/i, "");
}

// Next.js のクライアントバンドルへインライン展開するため必ずドット記法で参照する
const clientId = normalizeAdSenseClientId(process.env.NEXT_PUBLIC_ADSENSE_CLIENT);
const slotId = normalizeAdSenseSlotId(process.env.NEXT_PUBLIC_ADSENSE_SLOT);
const publisherId = extractAdSensePublisherId(clientId);

export const ADSENSE_CONFIG = {
  clientId,
  slotId,
  publisherId,
  isScriptEnabled: Boolean(clientId),
  isUnitEnabled: Boolean(clientId && slotId),
  isTestMode: process.env.NODE_ENV !== "production",
} as const;
