import type { MetadataRoute } from "next";
import { SITE } from "@/lib/seo";

// Robots qui collectent pour entraîner des IA : bloqués (cohérent avec tdm-reservation dans app/[lang]/layout.tsx).
// Les robots de recherche (Googlebot, Bingbot, OAI-SearchBot, Claude-SearchBot, PerplexityBot…) restent autorisés.
// shortcut: liste à tenir à jour quand un nouveau robot d'entraînement apparaît
const ENTRAINEMENT_IA = [
  "GPTBot", // OpenAI
  "ClaudeBot", // Anthropic
  "anthropic-ai",
  "Google-Extended", // Gemini (n'a aucun effet sur Google Search)
  "Applebot-Extended", // Apple Intelligence
  "CCBot", // Common Crawl
  "meta-externalagent", // Meta
  "Bytespider", // ByteDance
  "cohere-training-data-crawler", // Cohere
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/" },
      { userAgent: ENTRAINEMENT_IA, disallow: "/" },
    ],
    sitemap: `${SITE}/sitemap.xml`,
  };
}
