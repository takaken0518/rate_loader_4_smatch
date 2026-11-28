import type { Metadata } from "next";
import { DashboardClient } from "@/components/DashboardClient";
import { ADSENSE_CONFIG } from "@/config/adsense";

export const metadata: Metadata = ADSENSE_CONFIG.clientId
  ? {
      other: {
        "google-adsense-account": ADSENSE_CONFIG.clientId,
      },
    }
  : {};

export default function HomePage() {
  return (
    <>
      {ADSENSE_CONFIG.clientId && (
        <script
          async
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(ADSENSE_CONFIG.clientId)}`}
          crossOrigin="anonymous"
        />
      )}
      <DashboardClient />
    </>
  );
}
