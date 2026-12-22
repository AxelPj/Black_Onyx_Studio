'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import './CharacterCarousel.css';
import { useI18n } from '@/lib/useI18n';

const CARTES = '/dawnfall/personnages';
// Flèche en ronces du bouton « remonter en haut » (ScrollToTop), tournée vers la gauche / la droite
const FLECHE = '/commun/fleche-haut.webp';

/* Ordre d'affichage = ordre de ce tableau */
export const CHARACTERS = [
  { name: 'Michael', title: 'The Protagonist', src: `${CARTES}/michael.webp` },
  { name: 'Lily & Pierre', title: 'The Florists', src: `${CARTES}/lily-pierre.webp` },
  { name: 'Alexander', title: 'The Hero in Training', src: `${CARTES}/alexander.webp` },
  { name: 'Melinda', title: 'The Beekeeper', src: `${CARTES}/melinda.webp` },
  { name: 'Wonder', title: 'The Ray of Sunshine', src: `${CARTES}/wonder.webp` },
  { name: 'Innocent', title: 'The High Priest', src: `${CARTES}/innocent.webp` },
  { name: 'Eleanor', title: 'The Acolyte', src: `${CARTES}/eleanor.webp` },
  { name: 'Bertil', title: 'The Troublemaker', src: `${CARTES}/bertil.webp` },
  { name: 'Ashley', title: 'The Gloom Child', src: `${CARTES}/ashley.webp` },
  { name: 'Falk', title: 'The Crafty Youth', src: `${CARTES}/falk.webp` },
  { name: 'Evrard', title: 'The Lumberjack', src: `${CARTES}/evrard.webp` },
  { name: 'Morgane', title: 'Failed Mage-Archeologist', src: `${CARTES}/morgane.webp` },
  { name: 'Conrad', title: 'The Burgomaster', src: `${CARTES}/conrad.webp` },
];

export default function CharacterCarousel({ characters = CHARACTERS, heading = null, embleme = '/dawnfall/embleme-histoire.svg', autoplay = 6000 }) {
  const t = useI18n().t.jeux;
  const titre = heading ?? t.personnagesTitre;
  const N = characters.length;
  const [cur, setCur] = useState(0);
  const [paused, setPaused] = useState(false);
  const drag = useRef(null);
  // Portraits : rien à l'ouverture de la page, puis tous d'un coup quand la section approche
  // (en lazy un par un, une carte qui entre dans le carrousel arrive vide un instant)
  const sectionRef = useRef(null);
  const [proche, setProche] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setProche(true); io.disconnect(); } }, { rootMargin: '800px 0px' });
    io.observe(sectionRef.current);
    return () => io.disconnect();
  }, []);
  // position précédente, pour séquencer l'animation (state ajusté au rendu : une ref ne se lit pas pendant le rendu)
  const [suivi, setSuivi] = useState({ cur: 0, prev: 0 });
  if (suivi.cur !== cur) setSuivi({ cur, prev: suivi.cur });
  const dist = (i, c) => { let d = i - c; if (d > N / 2) d -= N; if (d < -N / 2) d += N; return d; };

  const go = useCallback((i) => setCur(((i % N) + N) % N), [N]);
  const next = useCallback(() => setCur((c) => (c + 1) % N), [N]);
  const prev = useCallback(() => setCur((c) => (c - 1 + N) % N), [N]);

  useEffect(() => {
    if (!autoplay || paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(next, autoplay);
    return () => clearInterval(t);
  }, [autoplay, paused, next]);

  const onKey = (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); next(); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); prev(); }
  };

  const onDown = (e) => { drag.current = { x: e.clientX, moved: false }; };
  const onMove = (e) => {
    if (!drag.current) return;
    const dx = e.clientX - drag.current.x;
    if (Math.abs(dx) > 60) { (dx < 0 ? next : prev)(); drag.current = { x: e.clientX, moved: true }; }
  };
  const onUp = () => { setTimeout(() => { drag.current = null; }, 0); };

  return (
    <section ref={sectionRef} className="bo-chars" aria-roledescription={t.carrousel} aria-label={titre}
      tabIndex={0} onKeyDown={onKey}
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      {embleme && <img loading="lazy" className="df-embleme apparition" src={embleme} alt="" aria-hidden="true" />}
      {titre && <h2 className="bo-chars__heading df-cadre-titre">{titre}</h2>}

      <div className="bo-chars__stage" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerLeave={onUp}>
        {characters.map((c, i) => {
          const d = dist(i, cur);                // distance circulaire la plus courte
          const a = Math.abs(d);
          // la carte qui s'approche du centre attend que celle de devant soit partie
          const approaching = a < Math.abs(dist(i, suivi.prev));
          return (
            <button key={c.name} type="button" className="bo-chars__card"
              aria-label={`${c.name}, ${c.title}`} aria-current={d === 0}
              tabIndex={d === 0 ? 0 : -1}
              onClick={() => { if (!drag.current?.moved) go(i); }}
              style={{
                '--d': d, '--a': Math.min(a, 4), '--rot': `${-Math.sign(d) * Math.min(a, 1) * 48}deg`,
                zIndex: 100 - a,
                '--delay': approaching ? '.32s' : '0s',
                opacity: a > 3 ? 0 : 1,
                visibility: a > 3 ? 'hidden' : 'visible', // cachée : plus dessinée du tout
                pointerEvents: a > 3 ? 'none' : 'auto',
              }}>
              <img loading={proche ? 'eager' : 'lazy'} src={c.src} alt="" draggable="false" />
            </button>
          );
        })}
      </div>

      <div className="bo-chars__nav">
        <button type="button" className="bo-chars__arrow" onClick={prev} aria-label={t.precedent}><img loading="lazy" src={FLECHE} alt="" style={{ rotate: '-90deg' }} /></button>
        <p className="bo-chars__name" aria-live="polite">
          <strong>{characters[cur].name}</strong><span>{characters[cur].title}</span>
        </p>
        <button type="button" className="bo-chars__arrow" onClick={next} aria-label={t.suivant}><img loading="lazy" src={FLECHE} alt="" style={{ rotate: '90deg' }} /></button>
      </div>

      <div className="bo-chars__dots">
        {characters.map((c, i) => (
          <button key={c.name} type="button" className={i === cur ? 'is-on' : ''}
            onClick={() => go(i)} aria-label={c.name} />
        ))}
      </div>
    </section>
  );
}
