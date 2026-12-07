'use client';

import { useRef } from 'react';
import RpgHeader from '../commun/Header';
import { useIntroTimeline } from './useIntroTimeline';
import './hero-banner.css';

const gifTitle = '/intro/intro-titre.gif';
const gifPresents = '/intro/intro-presents.gif';
const finalFrame = '/intro/intro-final.webp';

/**
 * Banner de la page d'accueil Black Onyx Studio.
 *
 * - La page est noire pendant la scène (gobelin + potion).
 * - Quand le titre « Black Onyx Studio » se vide de sa couleur,
 *   la page se remplit de cette couleur, de bas en haut, avec la même surface en escalier.
 * - Le GIF joue une seule fois et s'arrête sur le titre blanc.
 *
 * Props
 *   ending       'title' | 'presents'  — fin sur le titre seul ou avec « Presents »
 *   fillColor    couleur de remplissage (par défaut l'orangé du logo)
 *   pageColor    couleur de départ de la page
 *   revealCtas   les boutons apparaissent en fondu à la fin de l'animation
 *   showReplay   affiche un bouton pour rejouer l'animation
 */
export default function HeroBanner({
  ending = 'title',
  fillColor = '#D3A068',
  pageColor = '#000000',
  revealCtas = true,
  showReplay = false,
}) {
  const rootRef = useRef(null);
  const gifBoxRef = useRef(null);
  const canvasRef = useRef(null);
  const gifUrl = ending === 'presents' ? gifPresents : gifTitle;
  const { fill, done, staticFinal, replay } = useIntroTimeline(gifUrl, { rootRef, gifBoxRef, canvasRef });

  const ctasVisible = !revealCtas || done;

  return (
    <section ref={rootRef} className="bo-hero" style={{ background: pageColor }}>
      <div
        className="bo-hero__fill"
        aria-hidden="true"
        style={{ clipPath: fill.clipPath, background: fillColor }}
      />

      <RpgHeader />

      <div className="bo-hero__main">
        <div ref={gifBoxRef} className="bo-hero__gif">
          {staticFinal ? (
            <img className="bo-pixel" src={finalFrame} alt="Black Onyx Studio" />
          ) : (
            <canvas
              ref={canvasRef}
              className="bo-pixel"
              role="img"
              aria-label="Animation : un gobelin grimpe sur une caisse et boit la potion, puis le titre Black Onyx Studio apparaît"
            />
          )}
          {showReplay && !staticFinal && (
            <button type="button" className="bo-hero__replay" onClick={replay} aria-label="Rejouer l'animation">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 12a9 9 0 1 0 3-6.7" />
                <path d="M3 4v5h5" />
              </svg>
            </button>
          )}
        </div>

        <div className={`bo-hero__ctas ${ctasVisible ? 'is-visible' : ''}`}>
          <a href="#jeux" className="bo-btn bo-btn--dark bo-btn--lg">Découvrir nos jeux</a>
          <a href="#studio" className="bo-btn bo-btn--outline bo-btn--lg">Le studio</a>
        </div>
      </div>
    </section>
  );
}
