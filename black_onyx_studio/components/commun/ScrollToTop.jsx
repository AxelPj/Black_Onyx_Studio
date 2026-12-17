'use client';

import { useState } from 'react';
import { useMotionValueEvent, useScroll } from 'motion/react';
import { useI18n } from '@/lib/useI18n';
import './ScrollToTop.css';

// Flèche en ronces (détourée de « arrow up.jpg » : fond transparent, recadrée au plus près)
const defaultArrow = '/commun/fleche-haut.webp';

export default function ScrollToTop({
  threshold = 300,
  iconSrc = defaultArrow,
  alt = null,
  blendMode = false,
}) {
  const [isVisible, setIsVisible] = useState(false);
  const { t } = useI18n();

  // motion partage un seul écouteur de défilement pour toute la page ; re-rendu seulement au passage du seuil
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, 'change', (y) => setIsVisible(y > threshold));

  const scrollToTop = () => {
    const reduit = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduit ? 'auto' : 'smooth' });
  };

  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label={alt ?? t.commun.remonter}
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
