'use client';

import { useRef } from 'react';
import Link from 'next/link';
import './Button.css';

// variante : 'sombre' sur fond orangé, 'dore' sur fond noir, 'contour-…' pour la version contour (classe bouton--<variante>).
// taille : 'petit' pour la version réduite.
// Avec un href qui commence par / ça fait un Link de Next (pas de rechargement, et l'écran de chargement marche).
export default function Button({ variante = 'sombre', taille = 'moyen', href, className = '', onClick, children, ...reste }) {
  const refBouton = useRef(null);
  const classes = `bouton bouton--${variante} ${taille === 'petit' ? 'bouton--petit' : ''} ${className}`.trim();
  const proprietes = {
    ref: refBouton,
    className: classes,
    onClick: (e) => {
      pulser(refBouton.current);
      onClick?.(e);
    },
    onAnimationEnd: () => refBouton.current?.classList.remove('est-en-pulsation'),
    ...reste,
  };

  if (!href) {
    return <button type="button" {...proprietes}>{children}</button>;
  }
  if (href.startsWith('/') && !reste.target) {
    return <Link href={href} {...proprietes}>{children}</Link>;
  }
  return <a href={href} {...proprietes}>{children}</a>;
}

// Pulsation au clic (boutons, flèche des vidéos, liens du header) : relancée à chaque clic
export function pulser(element) {
  if (!element) {
    return;
  }
  element.classList.remove('est-en-pulsation');
  void element.offsetWidth; // relance l'animation
  element.classList.add('est-en-pulsation');
}
