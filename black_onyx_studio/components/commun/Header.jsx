'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import '@fontsource/pixelify-sans/600.css';
import './header.css';

const LOGO_WHITE = '/logo/logo-white.png';
const ICON = '/logo/icon.png';

// Taille du texte du menu : la plus grande qui tient sur une ligne, entre ces deux valeurs.
// En dessous du minimum, le menu passe en bouton « Menu ».
const MENU_MAX_PX = 18;
const MENU_MIN_PX = 13;

const DEFAULT_LINKS = [
  { label: 'accueil', href: '/' },
  { label: 'notre studio', href: '/studio' },
  { label: 'jeux', href: '/jeux' },
  { label: 'contact', href: '/contact' },
];

// Pulsation au clic (même effet que les boutons de la page, aux couleurs du header)
function pulse(e) {
  const el = e.currentTarget.querySelector('.rch-label');
  if (!el) return;
  el.classList.remove('is-pulsing');
  void el.offsetWidth; // relance l'animation à chaque clic
  el.classList.add('is-pulsing');
}
const endPulse = (e) => e.target.classList.remove('is-pulsing');

function PixelCursor() {
  return (
    <svg className="rch-cursor" width="12" height="14" viewBox="0 0 6 7" shapeRendering="crispEdges" aria-hidden="true">
      <path d="M0 0h2v1h1v1h1v1h1v1h-1v1h-1v1h-1v1h-2z" fill="currentColor" />
    </svg>
  );
}

/**
 * Header « cadre RPG + curseur pixel »
 * Props : links [{ label, href }], activeHref (par défaut : la page courante), logoSrc, iconSrc, frameColor
 */
export default function RpgCursorHeader({
  links = DEFAULT_LINKS,
  activeHref = undefined,
  logoSrc = LOGO_WHITE,
  iconSrc = ICON,
  frameColor = '#D3A068',
}) {
  const pathname = usePathname();
  const currentIndex = links.findIndex((l) => l.href === (activeHref ?? pathname));
  const activeIndex = Math.max(0, currentIndex); // le curseur reste sur le 1er lien si aucune page ne correspond
  const [hovered, setHovered] = useState(null);
  const [open, setOpen] = useState(false);
  const selected = hovered ?? activeIndex;

  const rootRef = useRef(null);
  const panelRef = useRef(null);
  const emblemRef = useRef(null);
  const measureSmallRef = useRef(null);
  const measureLargeRef = useRef(null);
  const [fit, setFit] = useState({ size: MENU_MAX_PX, compact: false });

  // Mesure la largeur réelle des libellés (deux copies invisibles à 10 px et 110 px :
  // on en déduit la part qui grandit avec le texte et la part fixe — curseurs, marges),
  // puis calcule la taille qui tient dans la colonne à droite de l'icône.
  useLayoutEffect(() => {
    const panel = panelRef.current;
    const emblem = emblemRef.current;
    const small = measureSmallRef.current;
    const large = measureLargeRef.current;
    if (!panel || !emblem || !small || !large) return undefined;

    const update = () => {
      const cs = getComputedStyle(panel);
      const inner = panel.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      const gap = parseFloat(cs.columnGap) || 0;
      const column = (inner - emblem.offsetWidth - 2 * gap) / 2;

      const perPx = (large.scrollWidth - small.scrollWidth) / 100;
      const fixed = small.scrollWidth - 10 * perPx;
      const size = Math.floor((column - fixed - 4) / perPx);

      const next = size < MENU_MIN_PX
        ? { size: MENU_MIN_PX, compact: true }
        : { size: Math.min(MENU_MAX_PX, size), compact: false };
      setFit((prev) => (prev.size === next.size && prev.compact === next.compact ? prev : next));
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(panel);
    document.fonts?.ready.then(update); // la police pixel change la largeur une fois chargée
    return () => observer.disconnect();
  }, [links]);

  // Publie la hauteur du header (--site-header-h) : une section peut ainsi remonter sous le header
  // pour que son fond passe derrière (ex. le remplissage orangé de l'intro, voir accueil.css).
  useLayoutEffect(() => {
    const el = rootRef.current;
    if (!el) return undefined;
    const set = () => document.documentElement.style.setProperty('--site-header-h', `${el.offsetHeight}px`);
    set();
    const observer = new ResizeObserver(set);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const measureRow = (ref, px) => (
    <div ref={ref} className="rch-measure" style={{ fontSize: px }} aria-hidden="true">
      {links.map((l) => (
        <span key={l.href} className="rch-item">
          <span className="rch-cursor-slot" />
          {l.label}
        </span>
      ))}
    </div>
  );

  return (
    <div ref={rootRef} className={`rch ${fit.compact ? 'is-compact' : ''}`} style={{ '--rch-frame': frameColor }}>
      <div className="rch-measure-box">
        {measureRow(measureSmallRef, 10)}
        {measureRow(measureLargeRef, 110)}
      </div>
      <div className="rch-frame rch-notch">
        <div className="rch-gap rch-notch">
          <header ref={panelRef} className="rch-panel rch-notch">
            <a href="/" className="rch-brand" aria-label="Black Onyx Studio — accueil">
              <img src={logoSrc} alt="Black Onyx Studio" />
            </a>

            <img ref={emblemRef} className="rch-emblem" src={iconSrc} alt="" aria-hidden="true" />

            <button
              type="button"
              className="rch-toggle"
              aria-expanded={open}
              aria-controls="rch-nav"
              onClick={(e) => { pulse(e); setOpen((o) => !o); }}
              onAnimationEnd={endPulse}
            >
              <PixelCursor />
              <span className="rch-label">{open ? 'Fermer' : 'Menu'}</span>
            </button>

            <nav
              id="rch-nav"
              className={`rch-nav ${open ? 'is-open' : ''}`}
              aria-label="Navigation principale"
              style={fit.compact ? undefined : { fontSize: fit.size }}
              onMouseLeave={() => setHovered(null)}
            >
              {links.map((l, i) => (
                <a
                  key={l.href}
                  href={l.href}
                  className={`rch-item ${i === selected ? 'is-selected' : ''}`}
                  aria-current={i === currentIndex ? 'page' : undefined}
                  onMouseEnter={() => setHovered(i)}
                  onFocus={() => setHovered(i)}
                  onBlur={() => setHovered(null)}
                  onClick={(e) => { pulse(e); setOpen(false); }}
                  onAnimationEnd={endPulse}
                >
                  <span className="rch-cursor-slot">{i === selected && <PixelCursor />}</span>
                  <span className="rch-label">{l.label}</span>
                </a>
              ))}
            </nav>
          </header>
        </div>
      </div>
    </div>
  );
}
