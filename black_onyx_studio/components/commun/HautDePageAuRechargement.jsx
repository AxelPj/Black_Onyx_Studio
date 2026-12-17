'use client';

import { useEffect } from 'react';

// Au rechargement (F5 / ⌘R) : on remonte tout en haut et on enlève l'ancre (#dawnfall…) de l'adresse,
// sinon le navigateur revient direct sur l'ancre et on rate l'intro. Les liens d'ancre marchent toujours au clic.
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
