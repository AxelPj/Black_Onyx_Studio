// Textes : dictionaries/fr.json (la source) et dictionaries/en.json (traduit sur DeepL, en gardant les clés françaises)
import fr from '@/dictionaries/fr.json';
import en from '@/dictionaries/en.json';

export const LANGUES = ['fr', 'en'] as const;
export type Langue = (typeof LANGUES)[number];
export const LANGUE_DEFAUT: Langue = 'fr';
export type Textes = typeof fr;

const TEXTES: Record<Langue, Textes> = { fr, en };

export const estLangue = (l: string): l is Langue => (LANGUES as readonly string[]).includes(l);
export const textes = (l: Langue): Textes => TEXTES[l];

// Enlève la langue de l'adresse : /en/studio → /studio. Marche aussi avec /fr/… : côté serveur,
// usePathname renvoie l'adresse réécrite par le proxy (/fr/dawnfall), alors que le navigateur voit /dawnfall
export const sansLangue = (chemin: string) => chemin.replace(/^\/(en|fr)(?=\/|$)/, '') || '/';

export const lien = (chemin: string, l: Langue) =>
  l === LANGUE_DEFAUT || !chemin.startsWith('/') ? chemin : `/${l}${chemin === '/' ? '' : chemin}`;
