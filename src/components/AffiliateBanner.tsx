/* eslint-disable @next/next/no-img-element */
// ASP の外部バナー画像および 1x1 計測ピクセルは next/image の画像最適化プロキシを通すと
// ASP 規約違反やインプレッション計測漏れの原因になるため、ネイティブ img / picture を使用します。
"use client";

import React, { useCallback, useMemo, useState, useSyncExternalStore } from "react";
import { ExternalLink, Megaphone } from "lucide-react";
import { ADSENSE_CONFIG } from "@/config/adsense";
import {
  AFFILIATE_BANNERS,
  AFFILIATE_PRODUCTS,
  isSafeHttpUrl,
  type AffiliateLinkVariant,
} from "@/config/affiliates";
import { AdSenseUnit } from "@/components/AdSenseUnit";

interface AffiliateBannerProps {
  className?: string;
}

const LINK_VARIANT_CLASSES: Record<AffiliateLinkVariant, string> = {
  amazon:
    "border-amber-500/40 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25",
  rakuten:
    "border-rose-500/40 bg-rose-500/15 text-rose-200 hover:bg-rose-500/25",
  primary:
    "border-blue-500/40 bg-blue-500/15 text-blue-200 hover:bg-blue-500/25",
  default:
    "border-slate-700 bg-slate-800/80 text-slate-200 hover:bg-slate-700",
};

function TrackingPixel({ url }: { url?: string }) {
  if (!isSafeHttpUrl(url)) return null;
  return (
    <img
      src={url}
      alt=""
      aria-hidden="true"
      width={1}
      height={1}
      className="pointer-events-none absolute h-px w-px opacity-0"
    />
  );
}

function subscribeNoop() {
  return () => {};
}

function getServerBannerIndex(): number {
  return 0;
}

let cachedClientBannerIndex: number | null = null;

function getClientBannerIndex(count: number): number {
  if (count <= 1) return 0;
  if (cachedClientBannerIndex === null || cachedClientBannerIndex >= count) {
    cachedClientBannerIndex = Math.floor(Math.random() * count);
  }
  return cachedClientBannerIndex;
}

export function AffiliateBanner({ className = "" }: AffiliateBannerProps) {
  const [adSenseUnfilled, setAdSenseUnfilled] = useState(false);
  const handleAdSenseUnfilled = useCallback(() => {
    setAdSenseUnfilled(true);
  }, []);

  const activeBanners = useMemo(
    () =>
      AFFILIATE_BANNERS.filter(
        (b) =>
          b.enabled !== false &&
          isSafeHttpUrl(b.href) &&
          isSafeHttpUrl(b.imageUrl)
      ),
    []
  );

  const activeProducts = useMemo(
    () =>
      AFFILIATE_PRODUCTS.map((item) => ({
        ...item,
        validLinks: item.links.filter((link) => isSafeHttpUrl(link.href)),
      })).filter((item) => item.enabled !== false && item.validLinks.length > 0),
    []
  );

  // SSR/ハイドレーション時は 0 を返し、クライアントマウント後にランダムなバナーを選択する
  const bannerIndex = useSyncExternalStore(
    subscribeNoop,
    () => getClientBannerIndex(activeBanners.length),
    getServerBannerIndex
  );

  const showAdSense =
    ADSENSE_CONFIG.isUnitEnabled &&
    !adSenseUnfilled &&
    Boolean(ADSENSE_CONFIG.clientId && ADSENSE_CONFIG.slotId);

  if (showAdSense) {
    return (
      <aside
        aria-label="広告（パーソナライズ広告）"
        className={`rounded-2xl border border-slate-800/80 bg-slate-900/60 p-4 shadow-xl sm:p-5 ${className}`}
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="rounded border border-slate-700 bg-slate-800/90 px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-slate-300">
              PR
            </span>
            <span className="text-[11px] text-slate-400">
              広告（ユーザーの興味・関心に応じた広告が表示されます）
            </span>
          </div>
          {ADSENSE_CONFIG.isTestMode && (
            <span className="rounded border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
              Google AdSense（テストモード）
            </span>
          )}
        </div>

        <div className="min-h-[100px] overflow-hidden rounded-xl border border-slate-800/80 bg-slate-950/70 p-2 sm:p-3">
          <AdSenseUnit
            clientId={ADSENSE_CONFIG.clientId!}
            slotId={ADSENSE_CONFIG.slotId!}
            isTestMode={ADSENSE_CONFIG.isTestMode}
            onUnfilled={handleAdSenseUnfilled}
          />
        </div>
      </aside>
    );
  }

  const hasContent = activeBanners.length > 0 || activeProducts.length > 0;

  if (!hasContent) {
    if (process.env.NODE_ENV === "production") {
      return null;
    }

    return (
      <aside
        aria-label="アフィリエイト広告プレースホルダー"
        className={`rounded-2xl border border-dashed border-slate-700/80 bg-slate-900/50 p-4 sm:p-5 ${className}`}
      >
        <div className="mb-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="rounded border border-slate-700 bg-slate-800 px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-slate-300">
              PR / 広告
            </span>
            <span className="text-xs font-semibold text-slate-300">
              アフィリエイト広告枠（開発環境プレビュー）
            </span>
          </div>
          <span className="text-[11px] text-slate-500">
            本番環境では未設定時に自動で非表示になります
          </span>
        </div>
        <div className="flex flex-col items-center justify-center gap-1.5 rounded-xl border border-slate-800/80 bg-slate-950/60 px-4 py-5 text-center">
          <Megaphone className="h-5 w-5 text-slate-500" />
          <p className="text-xs text-slate-400">
            <code className="rounded bg-slate-800 px-1.5 py-0.5 text-sky-300">
              .env.local
            </code>{" "}
            に{" "}
            <code className="rounded bg-slate-800 px-1.5 py-0.5 text-sky-300">
              NEXT_PUBLIC_ADSENSE_CLIENT
            </code>{" "}
            /{" "}
            <code className="rounded bg-slate-800 px-1.5 py-0.5 text-sky-300">
              NEXT_PUBLIC_ADSENSE_SLOT
            </code>{" "}
            を設定して Google AdSense を有効化するか、{" "}
            <code className="rounded bg-slate-800 px-1.5 py-0.5 text-sky-300">
              src/config/affiliates.ts
            </code>{" "}
            にバナーや商品リンクを登録すると、ここに表示されます。
          </p>
          <p className="text-[11px] text-slate-500">
            ※ OBS 用オーバーレイ画面（/overlay）には広告は一切表示されません。
          </p>
        </div>
      </aside>
    );
  }

  const selectedBanner =
    activeBanners.length > 0
      ? activeBanners[bannerIndex % activeBanners.length]
      : null;

  return (
    <aside
      aria-label="プロモーション・アフィリエイト広告"
      className={`rounded-2xl border border-slate-800/80 bg-slate-900/60 p-4 shadow-xl sm:p-5 ${className}`}
    >
      {/* ステマ規制（景品表示法）に配慮したPR明示 */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="rounded border border-slate-700 bg-slate-800/90 px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-slate-300">
            PR
          </span>
          <span className="text-[11px] text-slate-400">
            アフィリエイト広告を含みます
          </span>
        </div>
      </div>

      <div className="space-y-4">
        {/* 横長バナー枠 */}
        {selectedBanner && (
          <div className="relative flex justify-center overflow-hidden rounded-xl border border-slate-800/80 bg-slate-950/70 p-2 sm:p-3">
            <a
              href={selectedBanner.href}
              target="_blank"
              rel="noopener noreferrer nofollow sponsored"
              className="block max-w-full transition hover:opacity-95"
            >
              {isSafeHttpUrl(selectedBanner.mobileImageUrl) ? (
                <picture>
                  <source
                    media="(max-width: 639px)"
                    srcSet={selectedBanner.mobileImageUrl}
                  />
                  <img
                    src={selectedBanner.imageUrl}
                    alt={selectedBanner.alt}
                    width={selectedBanner.width}
                    height={selectedBanner.height}
                    loading="lazy"
                    className="mx-auto h-auto max-w-full rounded-lg object-contain"
                  />
                </picture>
              ) : (
                <img
                  src={selectedBanner.imageUrl}
                  alt={selectedBanner.alt}
                  width={selectedBanner.width}
                  height={selectedBanner.height}
                  loading="lazy"
                  className="mx-auto h-auto max-w-full rounded-lg object-contain"
                />
              )}
            </a>
            <TrackingPixel url={selectedBanner.trackingPixelUrl} />
          </div>
        )}

        {/* おすすめアイテムカード枠 */}
        {activeProducts.length > 0 && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {activeProducts.map((product) => (
              <div
                key={product.id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/70 p-3.5"
              >
                <div className="flex gap-3">
                  {isSafeHttpUrl(product.imageUrl) && (
                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-slate-800 bg-slate-900">
                      <img
                        src={product.imageUrl}
                        alt={product.title}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  )}
                  <div className="min-w-0 flex-1 space-y-1">
                    {product.badge && (
                      <span className="inline-block rounded-md border border-blue-500/30 bg-blue-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-blue-300">
                        {product.badge}
                      </span>
                    )}
                    <h3 className="text-xs font-bold leading-snug text-slate-100 sm:text-sm">
                      {product.title}
                    </h3>
                    <p className="text-[11px] leading-relaxed text-slate-400">
                      {product.description}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {product.validLinks.map((link, idx) => {
                    const variantClass =
                      LINK_VARIANT_CLASSES[link.variant ?? "default"];
                    return (
                      <React.Fragment key={`${product.id}-link-${idx}`}>
                        <a
                          href={link.href}
                          target="_blank"
                          rel="noopener noreferrer nofollow sponsored"
                          className={`relative inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-bold transition active:scale-[0.98] ${variantClass}`}
                        >
                          <span>{link.label}</span>
                          <ExternalLink className="h-3 w-3 shrink-0" />
                        </a>
                        <TrackingPixel url={link.trackingPixelUrl} />
                      </React.Fragment>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
}
