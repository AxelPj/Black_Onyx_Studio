'use client';

import { useRef } from 'react';
import './NextArrow.css';

/**
 * Bouton « vidéo suivante » dans le style des boutons contour du site : pas de fond, 4 coins arrondis autour
 * qui se resserrent au survol, pulsation au clic ; dedans, une flèche goofy qui part du haut et file vers la droite.
 * À mettre dans <HandDrawnFrame> : elle s'accroche toute seule au milieu de la diagonale du bas.
 * Ailleurs : à poser en bas à droite de la vidéo (le parent doit être en position: relative).
 *
 * Props
 *   onClick   action (passer à la vidéo suivante)
 *   label     texte pour les lecteurs d'écran ('Vidéo suivante')
 *   color     couleur des coins et de la pulsation (#141012)
 *   arrow     couleur de la flèche (#141012)
 *   bg        fond du bouton (aucun par défaut) ; avec un fond, les coins restent autour, comme les boutons pleins
 *   size      taille en px (56)
 *   className classes en plus (pour la placer autrement)
 */
export default function NextArrow({ onClick, label = 'Vidéo suivante', color = '#141012', arrow = '#141012', bg = null, size = 56, className = '', ...rest }) {
  const ref = useRef(null);

  const handleClick = (e) => {
    const el = ref.current;
    if (el) {
      el.classList.remove('est-en-pulsation');
      void el.offsetWidth; // rejoue la pulsation à chaque clic
      el.classList.add('est-en-pulsation');
    }
    onClick?.(e);
  };

  return (
    <button
      ref={ref}
      type="button"
      className={`fleche-suivante ${bg ? 'fleche-suivante--pleine' : ''} ${className}`}
      onClick={handleClick}
      onAnimationEnd={() => ref.current?.classList.remove('est-en-pulsation')}
      aria-label={label}
      title={label}
      style={{ '--fleche-couleur': color, '--fleche-couleur-pointe': arrow, '--fleche-taille': `${size}px`, ...(bg ? { '--fleche-fond': bg } : {}) }}
      {...rest}
    >
      <svg viewBox="0 0 26 24" aria-hidden="true" focusable="false">
        {/* tige dodue, un peu bosselée : descend du haut, gros virage tout rond, part vers la droite */}
        <path d="M6.2 2.6c-.5 2.2.4 3.6.1 6-.3 2.4.2 4.3 1.6 5.7 1.6 1.6 3.9 2 6.6 1.8h2.4" fill="none" stroke="currentColor" strokeWidth="5.2" strokeLinecap="round" strokeLinejoin="round" />
        {/* grosse pointe ronde comme un bonbon */}
        <path transform="translate(2.4 0)" d="M13.2 9.6c0-1.3 1.5-2 2.5-1.2l5.6 5.1c.8.7.8 1.9 0 2.6l-5.6 4.9c-1 .9-2.5.2-2.5-1.1Z" fill="currentColor" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
      </svg>
    </button>
  );
}
