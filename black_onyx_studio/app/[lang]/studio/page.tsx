import type { Metadata } from "next";
import StudioHistoire from "@/components/studio/StudioHistoire";
import { estLangue, textes, type Langue } from "@/lib/i18n";
import { alternates } from "@/lib/seo";

const langue = (l: string): Langue => (estLangue(l) ? l : "fr");

export async function generateMetadata({ params }: PageProps<"/[lang]/studio">): Promise<Metadata> {
  const l = langue((await params).lang);
  const t = textes(l).meta;
  return { title: t.studio, description: t.studioDescription, alternates: alternates("/studio", l) };
}

export default async function Studio({ params }: PageProps<"/[lang]/studio">) {
  return <StudioHistoire langue={langue((await params).lang)} />;
}
