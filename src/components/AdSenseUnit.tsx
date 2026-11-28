"use client";

import React, { useEffect, useRef } from "react";

declare global {
  interface Window {
    adsbygoogle?: Array<Record<string, unknown>>;
  }
}

interface AdSenseUnitProps {
  clientId: string;
  slotId: string;
  isTestMode?: boolean;
  onUnfilled?: () => void;
}

/**
 * Google AdSense ディスプレイ広告ユニット
 */
export function AdSenseUnit({
  clientId,
  slotId,
  isTestMode = false,
  onUnfilled,
}: AdSenseUnitProps) {
  const insRef = useRef<HTMLModElement | null>(null);

  useEffect(() => {
    const insEl = insRef.current;
    if (!insEl) return;

    const observer = new MutationObserver(() => {
      const status = insEl.getAttribute("data-ad-status");
      if (status === "unfilled" && !isTestMode) {
        onUnfilled?.();
      }
    });

    observer.observe(insEl, {
      attributes: true,
      attributeFilter: ["data-ad-status"],
    });

    // React StrictMode による二重 push エラーを防止する
    if (!insEl.getAttribute("data-adsbygoogle-status")) {
      try {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      } catch {
        if (!isTestMode) {
          onUnfilled?.();
        }
      }
    }

    return () => {
      observer.disconnect();
    };
  }, [clientId, slotId, isTestMode, onUnfilled]);

  return (
    <ins
      ref={insRef}
      className="adsbygoogle block w-full"
      style={{ display: "block", minHeight: "100px" }}
      data-ad-client={clientId}
      data-ad-slot={slotId}
      data-ad-format="auto"
      data-full-width-responsive="true"
      {...(isTestMode ? { "data-adtest": "on" } : {})}
    />
  );
}
