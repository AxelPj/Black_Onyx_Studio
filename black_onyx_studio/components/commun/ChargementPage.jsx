'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import PetalLoader from './PetalLoader';

const FADE = 450; // ms : fondu au noir avant de changer de page (= transition d'opacité de .bo-loader)
const DUREE_MIN = 1400; // ms : l'écran reste au moins ce temps
const SECURITE = 8000; // ms : on le retire quoi qu'il arrive (navigation annulée, erreur…)

function lienVersAutrePage(e) {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return null;
  const a = e.target.closest?.('a[href]');
  if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return null;
  const url = new URL(a.href, location.href);
  if (url.origin !== location.origin || url.pathname === location.pathname) return null;
  return url.pathname + url.search + url.hash;
}

// Marche sur tous les liens internes sans composant spécial : au clic le noir arrive en fondu, la page change
// derrière, puis il s'efface une fois la nouvelle page affichée (au moins DUREE_MIN).
export default function ChargementPage() {
  const router = useRouter();
  const pathname = usePathname();
  const [show, setShow] = useState(false);
  const debut = useRef(0);

  // Phase de capture : passe avant les onClick des liens (Link de Next n'agit pas si l'événement est annulé)
  useEffect(() => {
    let t;
    const auClic = (e) => {
      const href = lienVersAutrePage(e);
      if (!href) return;
      e.preventDefault();
      debut.current = performance.now();
      setShow(true);
      clearTimeout(t);
      t = setTimeout(() => router.push(href), FADE); // on attend que le noir couvre l'écran
    };
    document.addEventListener('click', auClic, true);
    return () => { document.removeEventListener('click', auClic, true); clearTimeout(t); };
  }, [router]);

  // Nouvelle page affichée : on referme après la durée minimale, en haut de la page
  useEffect(() => {
    if (!show) return undefined;
    const reste = Math.max(0, DUREE_MIN - (performance.now() - debut.current));
    const t = setTimeout(() => { window.scrollTo(0, 0); setShow(false); }, reste);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- seulement au changement de page
  }, [pathname]);

  useEffect(() => {
    if (!show) return undefined;
    const t = setTimeout(() => setShow(false), SECURITE);
    return () => clearTimeout(t);
  }, [show]);

  return <PetalLoader show={show} />;
}
