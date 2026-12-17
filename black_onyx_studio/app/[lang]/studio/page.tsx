import type { Metadata } from "next";
import StudioHistoire from "@/components/studio/StudioHistoire";
import { estLangue, textes, type Langue } from "@/lib/i18n";

const langue = (l: string): Langue => (estLangue(l) ? l : "fr");

export async function generateMetadata({ params }: PageProps<"/[lang]/studio">): Promise<Metadata> {
  return { title: textes(langue((await params).lang)).meta.studio };
}

export default async function Studio({ params }: PageProps<"/[lang]/studio">) {
  return <StudioHistoire lang={langue((await params).lang)} />;
}
