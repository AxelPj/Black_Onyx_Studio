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
export default function Button({ variant = 'dark', size = 'md', href, className = '', onClick, children, ...rest }) {
  const ref = useRef(null);

  const handleClick = (e) => {
    const el = ref.current;
    if (el) {
      el.classList.remove('is-pulsing');
      void el.offsetWidth; // relance l'animation à chaque clic
      el.classList.add('is-pulsing');
    }
    onClick?.(e);
  };

  const cls = `bo-button bo-button--${variant} ${size === 'sm' ? 'bo-button--sm' : ''} ${className}`.trim();
  const props = {
    ref,
    className: cls,
    onClick: handleClick,
    onAnimationEnd: () => ref.current?.classList.remove('is-pulsing'),
    ...rest,
  };

  return href
    ? <a href={href} {...props}>{children}</a>
    : <button type="button" {...props}>{children}</button>;
}
