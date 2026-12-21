import type { Metadata } from "next";
import { Accueil } from "@/components/accueil";
import { estLangue } from "@/lib/i18n";
import { alternates } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  return { alternates: alternates("/", estLangue(lang) ? lang : "fr") };
}

export default function Home() {
  return <Accueil />;
}
