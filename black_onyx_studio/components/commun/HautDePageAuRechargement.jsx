'use client';

import { useEffect } from 'react';

/**
 * Au rechargement de la page (F5 / ⌘R) : retour tout en haut, et l'ancre (#dawnfall…) est retirée de l'adresse.
 * Sans ça, le navigateur revient sur l'ancre ou sur l'ancienne position, et on rate l'intro.
 * Les liens d'ancre (« Découvrir DawnFall ») continuent de fonctionner normalement au clic.
 */
export default function HautDePageAuRechargement() {
  useEffect(() => {
    if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
    const navigation = performance.getEntriesByType('navigation')[0];
    if (navigation?.type !== 'reload') return;
    if (window.location.hash) {
      window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
    }
    window.scrollTo(0, 0);
  }, []);

  return null;
}
