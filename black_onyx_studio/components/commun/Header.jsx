'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import '@fontsource/pixelify-sans/600.css';
import './header.css';

const LOGO_WHITE = '/logo/logo-white.webp';
const ICON = '/logo/icon.webp';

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
  const el = e.currentTarget.querySelector('.entete__libelle');
  if (!el) return;
  el.classList.remove('est-en-pulsation');
  void el.offsetWidth; // relance l'animation à chaque clic
  el.classList.add('est-en-pulsation');
}
const endPulse = (e) => e.target.classList.remove('est-en-pulsation');

function PixelCursor() {
  return (
    <svg className="entete__curseur" width="20" height="17" viewBox="-0.5 -0.5 24 21" aria-hidden="true">
      {/* Losange + chevron (bras d'épaisseur constante, bouts coupés droit), relevés sur la flèche de la diapo « Design Pillars » */}
      <g fill="currentColor" stroke="currentColor" strokeWidth="0.6" strokeLinejoin="round">
        <path d="M2.5 7 8 10 3.5 14 0 10.5Z" />
        <path d="M8 0 22.5 10 8 20 8 14.5 14.5 10 8 5.5Z" />
      </g>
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

  // Publie la hauteur du header (--hauteur-entete) : une section peut ainsi remonter sous le header
  // pour que son fond passe derrière (ex. le remplissage orangé de l'intro, voir accueil.css).
  useLayoutEffect(() => {
    const el = rootRef.current;
    if (!el) return undefined;
    const set = () => document.documentElement.style.setProperty('--hauteur-entete', `${el.offsetHeight}px`);
    set();
    const observer = new ResizeObserver(set);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const measureRow = (ref, px) => (
    <div ref={ref} className="entete__mesure" style={{ fontSize: px }} aria-hidden="true">
      {links.map((l) => (
        <span key={l.href} className="entete__lien">
          <span className="entete__place-curseur" />
          {l.label}
        </span>
      ))}
    </div>
  );

  return (
    <div ref={rootRef} className={`entete ${fit.compact ? 'est-compact' : ''}`} style={{ '--entete-couleur-cadre': frameColor }}>
      <div className="entete__boite-mesure">
        {measureRow(measureSmallRef, 10)}
        {measureRow(measureLargeRef, 110)}
      </div>
      <div className="entete__cadre coins-pixel">
        <div className="entete__filet coins-pixel">
          <header ref={panelRef} className="entete__panneau coins-pixel">
            <a href="/" className="entete__marque" aria-label="Black Onyx Studio — accueil">
              <img src={logoSrc} alt="Black Onyx Studio" />
            </a>

            <img ref={emblemRef} className="entete__embleme" src={iconSrc} alt="" aria-hidden="true" />

            <button
              type="button"
              className="entete__bouton-menu"
              aria-expanded={open}
              aria-controls="entete__nav"
              onClick={(e) => { pulse(e); setOpen((o) => !o); }}
              onAnimationEnd={endPulse}
            >
              <PixelCursor />
              <span className="entete__libelle">{open ? 'Fermer' : 'Menu'}</span>
            </button>

            <nav
              id="entete__nav"
              className={`entete__nav ${open ? 'est-ouvert' : ''}`}
              aria-label="Navigation principale"
              style={fit.compact ? undefined : { fontSize: fit.size }}
              onMouseLeave={() => setHovered(null)}
            >
              {links.map((l, i) => (
                <a
                  key={l.href}
                  href={l.href}
                  className={`entete__lien ${i === selected ? 'est-selectionne' : ''}`}
                  aria-current={i === currentIndex ? 'page' : undefined}
                  onMouseEnter={() => setHovered(i)}
                  onFocus={() => setHovered(i)}
                  onBlur={() => setHovered(null)}
                  onClick={(e) => { pulse(e); setOpen(false); }}
                  onAnimationEnd={endPulse}
                >
                  <span className="entete__place-curseur">{i === selected && <PixelCursor />}</span>
                  <span className="entete__libelle">{l.label}</span>
                </a>
              ))}
            </nav>
          </header>
        </div>
      </div>
    </div>
  );
}
