'use client';
import { useParams } from 'next/navigation';
import { estLangue, lien, textes } from './i18n';

// La langue vient du segment [lang] de la route et pas de l'adresse : le proxy réécrit les adresses françaises
// vers /fr, donc côté serveur l'adresse vaut /fr/… alors que le navigateur voit /… . Avec [lang] c'est pareil des deux côtés.
export function useI18n() {
  const { lang } = useParams<{ lang?: string }>() ?? {};
  const langue = lang && estLangue(lang) ? lang : 'fr';
  return { langue, t: textes(langue), lien: (chemin: string) => lien(chemin, langue) };
}
