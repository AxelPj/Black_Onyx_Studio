'use client';

import { useState, useEffect } from 'react';
import './ScrollToTop.css';

// Flèche en ronces (détourée de « arrow up.jpg » : fond transparent, recadrée au plus près)
const defaultArrow = '/commun/fleche-haut.webp';

/**
 * Bouton « remonter en haut de la page », en bas à droite, visible après `threshold` px de défilement.
 *
 * Props
 *   threshold  défilement (px) à partir duquel le bouton apparaît
 *   iconSrc    image de la flèche
 *   alt        libellé du bouton (lecteurs d'écran)
 *   blendMode  true = mix-blend-mode: screen, pour une image sur fond noir (inutile avec la flèche détourée)
 */
export default function ScrollToTop({
  threshold = 300,
  iconSrc = defaultArrow,
  alt = 'Remonter en haut de la page',
  blendMode = false,
}) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsVisible(window.scrollY > threshold);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener('scroll', handleScroll);
  }, [threshold]);

  const scrollToTop = () => {
    const reduit = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduit ? 'auto' : 'smooth' });
  };

  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label={alt}
      className={`scroll-to-top ${isVisible ? 'scroll-to-top--visible' : ''}`}
    >
      <img
        src={iconSrc}
        alt=""
        aria-hidden="true"
        className={`scroll-to-top__icon ${blendMode ? 'scroll-to-top__icon--blend' : ''}`}
      />
    </button>
  );
}
