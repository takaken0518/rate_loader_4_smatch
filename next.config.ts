import type { NextConfig } from "next";

const isProd = process.env.NODE_ENV === "production";
const isAdSenseEnabled = /^(?:ca-)?pub-\d{10,20}$/i.test(
  (process.env.NEXT_PUBLIC_ADSENSE_CLIENT ?? "").trim()
);

const cspDirectives = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isProd ? "" : " 'unsafe-eval'"}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isProd ? ["upgrade-insecure-requests"] : []),
];

const adSenseScriptSources = isAdSenseEnabled
  ? " https://pagead2.googlesyndication.com https://partner.googleadservices.com https://tpc.googlesyndication.com https://ep1.adtrafficquality.google https://ep2.adtrafficquality.google https://www.googletagservices.com https://www.google.com https://fundingchoicesmessages.google.com"
  : "";

const adSenseFrameSources = isAdSenseEnabled
  ? " https://googleads.g.doubleclick.net https://tpc.googlesyndication.com https://pagead2.googlesyndication.com https://ep1.adtrafficquality.google https://ep2.adtrafficquality.google https://www.google.com https://fundingchoicesmessages.google.com"
  : "";

const adSenseConnectSources = isAdSenseEnabled
  ? " https://pagead2.googlesyndication.com https://googleads.g.doubleclick.net https://ep1.adtrafficquality.google https://ep2.adtrafficquality.google https://csi.gstatic.com https://fundingchoicesmessages.google.com"
  : "";

const adSenseFontSources = isAdSenseEnabled ? " https://fonts.gstatic.com" : "";

// トップページのみアフィリエイトバナー画像・1x1計測ピクセル（外部HTTPS画像）および AdSense 有効時の配信ドメインを許可
const topPageCspDirectives = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isProd ? "" : " 'unsafe-eval'"}${adSenseScriptSources}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  `font-src 'self' data:${adSenseFontSources}`,
  `connect-src 'self'${adSenseConnectSources}`,
  ...(isAdSenseEnabled ? [`frame-src 'self'${adSenseFrameSources}`] : []),
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isProd ? ["upgrade-insecure-requests"] : []),
];

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
  },
  { key: "Content-Security-Policy", value: cspDirectives.join("; ") },
  ...(isProd
    ? [
        {
          key: "Strict-Transport-Security",
          value: "max-age=63072000; includeSubDomains",
        },
      ]
    : []),
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
      {
        source: "/",
        headers: [
          {
            key: "Content-Security-Policy",
            value: topPageCspDirectives.join("; "),
          },
        ],
      },
    ];
  },
};

export default nextConfig;
