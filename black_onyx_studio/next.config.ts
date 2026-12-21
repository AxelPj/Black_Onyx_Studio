import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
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
