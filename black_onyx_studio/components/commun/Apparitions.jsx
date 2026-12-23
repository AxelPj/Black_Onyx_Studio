'use client';

import { useEffect } from 'react';
import './Apparitions.css';

// Les .apparition sont cachés puis arrivent en fondu quand ils entrent à l'écran. Délai : style={{ '--delai': '150ms' }}.
// Sans JavaScript ou avec « réduire les animations », tout reste visible (voir Apparitions.css).
export default function Apparitions() {
  useEffect(activerApparitions, []);

  return null;
}

function activerApparitions() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return undefined;
  }
  // Cas général : l'élément part dès qu'il a passé le bas de l'écran de 4 % (plus tôt = moins d'attente)
  const observateur = new IntersectionObserver(quandVisible, { rootMargin: '0px 0px -4% 0px', threshold: 0 });
  // .apparition--surgit (Proxima) : part un peu AVANT d'entrer à l'écran, pour être déjà en train de monter quand on arrive
  const observateurTot = new IntersectionObserver(quandVisible, { rootMargin: '0px 0px 20% 0px', threshold: 0 });

  observerElements(observateur, observateurTot);
  numeroterLignes();
  window.addEventListener('resize', numeroterLignes);
  document.documentElement.classList.add('apparitions-actives');
  return () => {
    window.removeEventListener('resize', numeroterLignes);
    observateur.disconnect();
    observateurTot.disconnect();
    document.documentElement.classList.remove('apparitions-actives');
  };
}

function quandVisible(entrees, observateur) {
  for (const entree of entrees) {
    if (!entree.isIntersecting) {
      continue;
    }
    entree.target.classList.add('est-apparu');
    observateur.unobserve(entree.target); // une seule fois
  }
}

// Les éléments déjà à l'écran au chargement restent visibles sans animation
function observerElements(observateur, observateurTot) {
  for (const element of document.querySelectorAll('.apparition')) {
    const cadre = element.getBoundingClientRect();

    if (cadre.top < window.innerHeight && cadre.bottom > 0) {
      element.classList.add('est-apparu', 'sans-transition');
    } else if (element.classList.contains('apparition--surgit')) {
      observateurTot.observe(element);
    } else {
      observateur.observe(element);
    }
  }
}

// Textes ligne par ligne (TexteEnLignes) : numéro de ligne de chaque mot → --ligne, qui décale son départ
function numeroterLignes() {
  for (const texte of document.querySelectorAll('.apparition--lignes:not(.est-apparu)')) {
    let ligne = -1;
    let haut = null;

    for (const mot of texte.querySelectorAll('.mot')) {
      if (haut === null || mot.offsetTop > haut + 2) {
        ligne++;
        haut = mot.offsetTop;
      }
      mot.style.setProperty('--ligne', ligne);
    }
  }
}
