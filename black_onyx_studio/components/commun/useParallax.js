'use client';

import { useEffect, useRef } from 'react';

/**
 * Parallaxe : l'élément (une image plus haute que son cadre) glisse verticalement selon le défilement.
 * vitesse 0.3 = l'image défile 30 % moins vite que la page. Rien si l'utilisateur réduit les animations.
 * Renvoie la ref à poser sur l'élément ; son cadre (parent) sert de repère.
 */
export default function useParallax(vitesse = 0.3) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let image = 0;
    const maj = () => {
      image = 0;
      const cadre = (el.parentElement ?? el).getBoundingClientRect();
      // 0 quand le centre du cadre est au centre de l'écran
      const decalage = cadre.top + cadre.height / 2 - window.innerHeight / 2;
      el.style.transform = `translate3d(0, ${(-decalage * vitesse).toFixed(1)}px, 0)`;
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
  }, [vitesse]);
  return ref;
}
