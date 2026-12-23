'use client';

import { useRef } from 'react';
import { pulser } from './Button';
import './NextArrow.css';

// Dans un <HandDrawnFrame> elle se cale toute seule au milieu de la diagonale du bas.
// Ailleurs, pose-la en bas à droite de la vidéo (parent en position: relative).
export default function NextArrow({ onClick, libelle = 'Vidéo suivante', couleur = '#141012', pointe = '#141012', fond = null, taille = 56, className = '', ...reste }) {
  const refBouton = useRef(null);

  return (
    <button
      ref={refBouton}
      type="button"
      className={`fleche-suivante ${fond ? 'fleche-suivante--pleine' : ''} ${className}`}
      onClick={(e) => {
        pulser(refBouton.current);
        onClick?.(e);
      }}
      onAnimationEnd={() => refBouton.current?.classList.remove('est-en-pulsation')}
      aria-label={libelle}
      title={libelle}
      style={styleFleche(couleur, pointe, fond, taille)}
      {...reste}
    >
      <IconeFleche />
    </button>
  );
}

function styleFleche(couleur, pointe, fond, taille) {
  return {
    '--fleche-couleur': couleur,
    '--fleche-couleur-pointe': pointe,
    '--fleche-taille': `${taille}px`,
    ...(fond ? { '--fleche-fond': fond } : {}),
  };
}

function IconeFleche() {
  return (
    <svg viewBox="0 0 26 24" aria-hidden="true" focusable="false">
      {/* tige dodue, un peu bosselée : descend du haut, gros virage tout rond, part vers la droite */}
      <path d="M6.2 2.6c-.5 2.2.4 3.6.1 6-.3 2.4.2 4.3 1.6 5.7 1.6 1.6 3.9 2 6.6 1.8h2.4" fill="none" stroke="currentColor" strokeWidth="5.2" strokeLinecap="round" strokeLinejoin="round" />
      {/* grosse pointe ronde comme un bonbon */}
      <path transform="translate(2.4 0)" d="M13.2 9.6c0-1.3 1.5-2 2.5-1.2l5.6 5.1c.8.7.8 1.9 0 2.6l-5.6 4.9c-1 .9-2.5.2-2.5-1.1Z" fill="currentColor" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
    </svg>
  );
}
