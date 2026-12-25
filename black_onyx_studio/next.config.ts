import type { NextConfig } from "next";

const enDev = process.env.NODE_ENV === "development";

// Pas de nonce : les pages sont générées au build et servies depuis le cache statique (voir open-next.config.ts),
// alors qu'un nonce imposerait un rendu à chaque visite. D'où 'unsafe-inline' pour les scripts insérés par Next.js.
// 'unsafe-eval' : rechargement à chaud en dev uniquement.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${enDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data:",
  "media-src 'self'",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'", // contre le clickjacking
  ...(enDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const ENTETES_SECURITE = [
  { key: "Content-Security-Policy", value: csp },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" }, // anciens navigateurs qui ignorent frame-ancestors
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: ENTETES_SECURITE }];
  },
  experimental: {
    agentFeedback: true,
  },
  // cacheComponents (et partialPrefetching, qui en dépend) désactivés : pas encore pris en charge par OpenNext
  // sur Cloudflare, toutes les pages y répondaient 500. À réactiver quand OpenNext le gérera.
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
