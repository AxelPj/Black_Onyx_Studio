import type { Metadata } from "next";
import DawnfallPage from "@/components/dawnfall/DawnfallPage";
import { estLangue, textes } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/dawnfall">): Promise<Metadata> {
  const { lang } = await params;
  return { title: textes(estLangue(lang) ? lang : "fr").meta.jeux };
}

export default function Jeux() {
  return <DawnfallPage />;
}
