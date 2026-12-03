'use client';

import Button from '../commun/Button';
import { useEffect, useRef, useState } from 'react';
import { useIntroTimeline } from './useIntroTimeline';

const gifTitre = '/intro/intro-titre.gif';
const finalFrame = '/intro/intro-final.png';
const mascot = '/intro/image.png';

/**
 * Section 1 — Intro.
 * Page noire : le titre « Black Onyx Studio » apparaît, puis l'orangé monte
 * de bas en haut pendant que le titre se vide. Les boutons apparaissent à la fin.
 * Le GIF est joué dans un <canvas> sur la même horloge que le remplissage (voir useIntroTimeline).
 */
export default function HeroIntro({
  primary = { label: 'Découvrir DawnFall', href: '#dawnfall' },
  secondary = { label: 'Le studio', href: '#studio' },
}) {
  const rootRef = useRef(null);
  const gifBoxRef = useRef(null);
  const canvasRef = useRef(null);
  const { fill, done, staticFinal } = useIntroTimeline(gifTitre, { rootRef, gifBoxRef, canvasRef });
  const box = useBoxInRoot(rootRef, gifBoxRef);

  return (
    <div ref={rootRef} className="bo-hero">
      {/* Le gobelin est dans le calque de remplissage : il est découpé par la même surface
          et monte avec l'orangé. Il est placé derrière le titre, à la position mesurée du GIF. */}
      <div className="bo-hero__fill" aria-hidden="true" style={{ clipPath: fill.clipPath }}>
        {box && (
          <img
            className="bo-pixel bo-hero__mascot"
            src={mascot}
            alt=""
            style={{ '--box-x': `${box.left}px`, '--box-y': `${box.top}px`, '--box-w': `${box.width}px`, '--box-h': `${box.height}px` }}
          />
        )}
      </div>

      <section className="bo-hero__main" aria-label="Introduction">
        <div ref={gifBoxRef} className="bo-hero__gif">
          {staticFinal ? (
            <img className="bo-pixel" src={finalFrame} alt="Black Onyx Studio" />
          ) : (
            <canvas
              ref={canvasRef}
              className="bo-pixel"
              role="img"
              aria-label="Black Onyx Studio : le titre se vide et la page se remplit d’orangé"
            />
          )}
        </div>
        <div className={`bo-hero__ctas ${done ? 'is-visible' : ''}`}>
          <Button variant="dark" href={primary.href}>{primary.label}</Button>
          <Button variant="ghost-dark" href={secondary.href}>{secondary.label}</Button>
        </div>
      </section>
    </div>
  );
}

/** Position du bloc titre (GIF) dans la section, mise à jour quand la taille change. */
function useBoxInRoot(rootRef, boxRef) {
  const [box, setBox] = useState(null);
  useEffect(() => {
    const root = rootRef.current;
    const el = boxRef.current;
    if (!root || !el) return undefined;
    const measure = () => {
      const r = root.getBoundingClientRect();
      const b = el.getBoundingClientRect();
      setBox({ left: b.left - r.left, top: b.top - r.top, width: b.width, height: b.height });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(root);
    ro.observe(el);
    return () => ro.disconnect();
  }, [rootRef, boxRef]);
  return box;
}
