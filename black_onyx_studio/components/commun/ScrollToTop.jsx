'use client';

import { useState } from 'react';
import { useMotionValueEvent, useScroll } from 'motion/react';
import { useI18n } from '@/lib/useI18n';
import './ScrollToTop.css';

// Flèche en ronces (détourée de « arrow up.jpg » : fond transparent, recadrée au plus près)
const FLECHE = '/commun/fleche-haut.webp';

export default function ScrollToTop({ seuil = 300, icone = FLECHE, texteAlternatif = null, fusion = false }) {
  const [visible, setVisible] = useState(false);
  const { t } = useI18n();
  const { scrollY } = useScroll();

  // motion partage un seul écouteur de défilement pour toute la page ; re-rendu seulement au passage du seuil
  useMotionValueEvent(scrollY, 'change', (y) => setVisible(y > seuil));

  return (
    <button
      type="button"
      onClick={remonter}
      aria-label={texteAlternatif ?? t.commun.remonter}
      className={`scroll-to-top ${visible ? 'scroll-to-top--visible' : ''}`}
    >
      <img
        src={icone}
        alt=""
        aria-hidden="true"
        className={`scroll-to-top__icon ${fusion ? 'scroll-to-top__icon--blend' : ''}`}
      />
    </button>
  );
}

function remonter() {
  const reduit = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  window.scrollTo({ top: 0, behavior: reduit ? 'auto' : 'smooth' });
}
