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
import { ORGANISATION, SITE, jsonLd } from "@/lib/seo";

// Les deux langues sont générées à l'avance (pages statiques) ; toute autre valeur donne une 404
export const generateStaticParams = () => LANGUES.map((lang) => ({ lang }));

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  const t = textes(estLangue(lang) ? lang : "fr").meta;
  return {
    metadataBase: new URL(SITE),
    title: { default: t.titreAccueil, template: `%s · ${t.titre}` },
    description: t.description,
    openGraph: { siteName: t.titre, type: "website" },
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
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(ORGANISATION)} />
        <FiltreOmbre />
        <HautDePageAuRechargement />
        <Header />
        {children}
        <StudioFooter langue={lang} />
        <ScrollToTop />
        <ChargementPage />
      </body>
    </html>
  );
}
