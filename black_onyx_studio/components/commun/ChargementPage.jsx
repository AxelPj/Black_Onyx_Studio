'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import PetalLoader from './PetalLoader';

const FONDU = 450; // ms : fondu au noir avant de changer de page (= transition d'opacité de .bo-loader)
const DUREE_MIN = 1400; // ms : l'écran reste au moins ce temps
const SECURITE = 8000; // ms : on le retire quoi qu'il arrive (navigation annulée, erreur…)

// Marche sur tous les liens internes sans composant spécial : au clic le noir arrive en fondu, la page change
// derrière, puis il s'efface une fois la nouvelle page affichée (au moins DUREE_MIN).
export default function ChargementPage() {
  const routeur = useRouter();
  const chemin = usePathname();
  const [visible, setVisible] = useState(false);
  const debut = useRef(0);

  useEffect(() => intercepterClics(routeur, debut, setVisible), [routeur]);
  // Nouvelle page affichée : on referme après la durée minimale, en haut de la page
  useEffect(() => {
    const reste = Math.max(0, DUREE_MIN - (performance.now() - debut.current));

    return visible ? fermerApres(reste, setVisible, true) : undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- seulement au changement de page
  }, [chemin]);
  useEffect(() => (visible ? fermerApres(SECURITE, setVisible, false) : undefined), [visible]);

  return <PetalLoader visible={visible} />;
}

// Phase de capture : passe avant les onClick des liens (Link de Next n'agit pas si l'événement est annulé)
function intercepterClics(routeur, debut, setVisible) {
  let minuteur;
  const auClic = (e) => {
    const adresse = lienVersAutrePage(e);

    if (!adresse) {
      return;
    }
    e.preventDefault();
    debut.current = performance.now();
    setVisible(true);
    clearTimeout(minuteur);
    minuteur = setTimeout(() => routeur.push(adresse), FONDU); // on attend que le noir couvre l'écran
  };

  document.addEventListener('click', auClic, true);
  return () => {
    document.removeEventListener('click', auClic, true);
    clearTimeout(minuteur);
  };
}

function fermerApres(delai, setVisible, remonter) {
  const minuteur = setTimeout(() => {
    if (remonter) {
      window.scrollTo(0, 0);
    }
    setVisible(false);
  }, delai);

  return () => clearTimeout(minuteur);
}

function lienVersAutrePage(e) {
  const lien = e.target.closest?.('a[href]');
  const url = lien ? new URL(lien.href, location.href) : null;
  const avecTouche = e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey;

  if (avecTouche || !lien || (lien.target && lien.target !== '_self') || lien.hasAttribute('download')) {
    return null;
  }
  if (url.origin !== location.origin || url.pathname === location.pathname) {
    return null;
  }
  return url.pathname + url.search + url.hash;
}
