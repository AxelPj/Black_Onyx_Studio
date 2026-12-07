'use client';

import { useRef } from 'react';
import './Button.css';

/**
 * Bouton Black Onyx — coins arrondis + pulsation au clic.
 *
 * Props
 *   variant  'dark' (plein noir, sur fond orangé) | 'gold' (plein orangé, sur fond noir)
 *            | 'ghost-dark' (contour noir, sur orangé) | 'ghost-gold' (contour orangé, sur noir)
 *   size     'md' (52 px) | 'sm' (42 px)
 *   href     si présent, rend un <a> ; sinon un <button>
 *   ...rest  transmis à l'élément (onClick, type, target, aria-*, etc.)
 */
// Nom de la variante (prop) → classe CSS
const VARIANTES = { dark: 'sombre', gold: 'dore', 'ghost-dark': 'contour-sombre', 'ghost-gold': 'contour-dore' };

export default function Button({ variant = 'dark', size = 'md', href, className = '', onClick, children, ...rest }) {
  const ref = useRef(null);

  const handleClick = (e) => {
    const el = ref.current;
    if (el) {
      el.classList.remove('est-en-pulsation');
      void el.offsetWidth; // relance l'animation à chaque clic
      el.classList.add('est-en-pulsation');
    }
    onClick?.(e);
  };

  const cls = `bouton bouton--${VARIANTES[variant] ?? variant} ${size === 'sm' ? 'bouton--petit' : ''} ${className}`.trim();
  const props = {
    ref,
    className: cls,
    onClick: handleClick,
    onAnimationEnd: () => ref.current?.classList.remove('est-en-pulsation'),
    ...rest,
  };

  return href
    ? <a href={href} {...props}>{children}</a>
    : <button type="button" {...props}>{children}</button>;
}
