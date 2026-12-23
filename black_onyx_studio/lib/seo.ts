// SEO : domaine du site, balises canonical + hreflang, données structurées (JSON-LD)
import { LANGUES, lien, type Langue } from './i18n';
import { RESEAUX } from '@/components/commun/reseaux';

export const SITE = 'https://blackonyxstudio.com';

// Versions d'une page dans chaque langue (chemin sans langue, ex. '/dawnfall') : / pour le français, /en/… pour l'anglais
export const versions = (chemin: string) =>
  Object.fromEntries(LANGUES.map((l) => [l, lien(chemin, l)])) as Record<Langue, string>;

// canonical = l'adresse de la page dans sa langue ; x-default = la version française (sans préfixe)
export const alternates = (chemin: string, l: Langue) => ({
  canonical: lien(chemin, l),
  languages: { ...versions(chemin), 'x-default': lien(chemin, 'fr') },
});

export const ORGANISATION_ID = `${SITE}/#organisation`;
export const ORGANISATION = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': ORGANISATION_ID,
  name: 'Black Onyx Studio',
  alternateName: 'Black Onyx',
  url: SITE,
  logo: `${SITE}/logo/icon.webp`,
  email: 'Team@blackonyxstudio.com',
  sameAs: RESEAUX.map((r) => r.adresse),
};

// < échappé : le JSON ne peut pas fermer la balise <script> (recommandation de la doc Next)
export const jsonLd = (donnees: object) => ({ __html: JSON.stringify(donnees).replace(/</g, '\\u003c') });
