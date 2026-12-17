'use client';

import { useRef } from 'react';
import Link from 'next/link';
import './Button.css';

// variant : 'dark' sur fond orangé, 'gold' sur fond noir, 'ghost-…' pour la version contour.
// Avec un href qui commence par / ça fait un Link de Next (pas de rechargement, et l'écran de chargement marche).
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

  if (!href) return <button type="button" {...props}>{children}</button>;
  return href.startsWith('/') && !rest.target
    ? <Link href={href} {...props}>{children}</Link>
    : <a href={href} {...props}>{children}</a>;
}
