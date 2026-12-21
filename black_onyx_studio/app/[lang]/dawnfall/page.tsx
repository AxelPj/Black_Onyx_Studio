import type { Metadata } from "next";
import DawnfallPage from "@/components/dawnfall/DawnfallPage";
import { estLangue, lien, textes, type Langue } from "@/lib/i18n";
import { ORGANISATION_ID, SITE, alternates, jsonLd } from "@/lib/seo";

const langue = (l: string): Langue => (estLangue(l) ? l : "fr");

export async function generateMetadata({ params }: PageProps<"/[lang]/dawnfall">): Promise<Metadata> {
  const l = langue((await params).lang);
  const t = textes(l).meta;
  return { title: t.jeux, description: t.dawnfallDescription, alternates: alternates("/dawnfall", l) };
}

export default async function Jeux({ params }: PageProps<"/[lang]/dawnfall">) {
  const l = langue((await params).lang);
  // shortcut: pas encore de page Steam ; l'ajouter dans sameAs (et offers) quand elle sera en ligne
  const jeu = {
    "@context": "https://schema.org",
    "@type": "VideoGame",
    name: "DawnFall",
    alternateName: "DawnFall — Flowers & Thorns",
    url: SITE + lien("/dawnfall", l),
    description: textes(l).meta.dawnfallDescription,
    genre: ["JRPG", "Dark fantasy"],
    image: `${SITE}/dawnfall/dawnfall-logo.webp`,
    inLanguage: ["fr", "en"],
    author: { "@id": ORGANISATION_ID },
    publisher: { "@id": ORGANISATION_ID },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(jeu)} />
      <DawnfallPage />
    </>
  );
}
