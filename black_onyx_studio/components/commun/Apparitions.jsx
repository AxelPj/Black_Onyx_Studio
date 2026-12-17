'use client';

import { useEffect } from 'react';
import './Apparitions.css';

/**
 * Apparition au défilement : les éléments `.apparition` de la page sont masqués,
 * puis apparaissent en fondu (et glissent un peu) quand ils entrent à l'écran.
 * Délai optionnel par élément : style={{ '--delai': '150ms' }}.
 * Sans JavaScript ou avec « réduire les animations », tout reste visible (voir Apparitions.css).
 */
export default function Apparitions() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const elements = document.querySelectorAll('.apparition');
    const quandVisible = (entrees, obs) => {
      for (const e of entrees) {
        if (!e.isIntersecting) continue;
        e.target.classList.add('est-apparu');
        obs.unobserve(e.target); // une seule fois
      }
    };
    // Cas général : l'élément part dès qu'il a passé le bas de l'écran de 4 % (plus tôt = moins d'attente)
    const observateur = new IntersectionObserver(quandVisible, { rootMargin: '0px 0px -4% 0px', threshold: 0 });
    // .apparition--surgit (Proxima) : part un peu AVANT d'entrer à l'écran, pour être déjà en train de monter quand on arrive
    const observateurTot = new IntersectionObserver(quandVisible, { rootMargin: '0px 0px 20% 0px', threshold: 0 });
    // Les éléments déjà à l'écran au chargement restent visibles sans animation
    for (const el of elements) {
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) el.classList.add('est-apparu', 'sans-transition');
      else (el.classList.contains('apparition--surgit') ? observateurTot : observateur).observe(el);
    }
    // Textes ligne par ligne (TexteEnLignes) : numéro de ligne de chaque mot → --ligne, qui décale son départ
    const numeroterLignes = () => {
      for (const texte of document.querySelectorAll('.apparition--lignes:not(.est-apparu)')) {
        let ligne = -1, haut = null;
        for (const mot of texte.querySelectorAll('.mot')) {
          if (haut === null || mot.offsetTop > haut + 2) { ligne++; haut = mot.offsetTop; }
          mot.style.setProperty('--ligne', ligne);
        }
      }
    };
    numeroterLignes();
    window.addEventListener('resize', numeroterLignes);
    document.documentElement.classList.add('apparitions-actives');
    return () => {
      window.removeEventListener('resize', numeroterLignes);
      observateur.disconnect();
      observateurTot.disconnect();
      document.documentElement.classList.remove('apparitions-actives');
    };
  }, []);
  return null;
}
