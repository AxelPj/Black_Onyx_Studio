'use client';

import { useEffect, useRef } from 'react';

/**
 * Parallaxe : l'élément (une image plus haute que son cadre) glisse verticalement selon le défilement.
 * amplitude 0.25 = l'image glisse d'au plus 25 % de la hauteur du cadre (sa marge en CSS : top -25 %, height 150 %).
 * Rien si l'utilisateur réduit les animations. Renvoie la ref à poser sur l'élément ; son cadre (parent) sert de repère.
 */
export default function useParallax(amplitude = 0.25) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let image = 0;
    const maj = () => {
      image = 0;
      const cadre = (el.parentElement ?? el).getBoundingClientRect();
      // -1 quand le cadre entre par le bas, 0 au centre de l'écran, 1 quand il sort par le haut : l'image ne dépasse jamais sa marge
      const p = (window.innerHeight / 2 - cadre.top - cadre.height / 2) / (window.innerHeight / 2 + cadre.height / 2);
      const y = Math.max(-1, Math.min(1, p)) * amplitude * cadre.height;
      el.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
    };
    const auDefilement = () => { if (!image) image = requestAnimationFrame(maj); };
    maj();
    window.addEventListener('scroll', auDefilement, { passive: true });
    window.addEventListener('resize', auDefilement);
    return () => {
      cancelAnimationFrame(image);
      window.removeEventListener('scroll', auDefilement);
      window.removeEventListener('resize', auDefilement);
    };
  }, [amplitude]);
  return ref;
}
