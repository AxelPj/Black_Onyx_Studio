import type { MetadataRoute } from "next";
import { LANGUES } from "@/lib/i18n";
import { SITE, versions } from "@/lib/seo";

// Pages du site (sans langue) : à compléter quand une page est ajoutée dans app/[lang]
const PAGES = ["/", "/dawnfall", "/studio", "/mentions-legales"];

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.flatMap((chemin) => {
    const v = versions(chemin);
    const languages = Object.fromEntries(LANGUES.map((l) => [l, SITE + v[l]]));
    return LANGUES.map((l) => ({ url: SITE + v[l], alternates: { languages } }));
  });
}
