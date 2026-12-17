import type { Metadata } from "next";
import { notFound } from "next/navigation";
import "@fontsource/chakra-petch/400.css";
import "@fontsource/chakra-petch/600.css";
import "@fontsource/chakra-petch/700.css";
import "../globals.css";
import Header from "@/components/commun/Header";
import StudioFooter from "@/components/commun/StudioFooter";
import HautDePageAuRechargement from "@/components/commun/HautDePageAuRechargement";
import ScrollToTop from "@/components/commun/ScrollToTop";
import FiltreOmbre from "@/components/commun/FiltreOmbre";
import ChargementPage from "@/components/commun/ChargementPage";
import { LANGUES, estLangue, textes } from "@/lib/i18n";

// Les deux langues sont générées à l'avance (pages statiques) ; toute autre valeur donne une 404
export const generateStaticParams = () => LANGUES.map((lang) => ({ lang }));

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  const t = textes(estLangue(lang) ? lang : "fr").meta;
  return {
    title: { default: t.titre, template: `%s · ${t.titre}` },
    description: t.description,
    // Opposition à la fouille de textes et de données (art. L. 122-5-3 CPI), lisible par machine (protocole TDMRep)
    other: { "tdm-reservation": "1" },
  };
}

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!estLangue(lang)) notFound();
  return (
    <html lang={lang} className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <FiltreOmbre />
        <HautDePageAuRechargement />
        <Header />
        {children}
        <StudioFooter lang={lang} />
        <ScrollToTop />
        <ChargementPage />
      </body>
    </html>
  );
}
