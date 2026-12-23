'use client';

import { preload } from 'react-dom';
import { useRef } from 'react';
import { motion, useInView, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import './GameHero.css';
import { useI18n } from '@/lib/useI18n';

// Plans du hero (public/dawnfall/hero) et logo du site
const HERO = '/dawnfall/hero';
// déjà floutée et assombrie (blur 2px, luminosité 0,5, saturation 0,9) : pas de flou CSS recalculé à chaque image du zoom
const banniere = `${HERO}/banniere-dawnfall-fond-floue.webp`;
const logo = '/dawnfall/dawnfall-logo.webp';

// Lissage du suivi de la souris (équivalent de l'ancien rattrapage de 6 % par image)
const RESSORT = { stiffness: 50, damping: 20 };

// Plans du fond vers l'avant : bannière floue → Michael → logo → tulipes et ronces → pétales (par-dessus le header).
// Recalculé seulement quand la souris bouge ou que la page défile, rien si les animations sont réduites.
export default function GameHero() {
  const refSection = useRef(null);
  const visible = useInView(refSection); // hors écran : animations en pause
  const { plan, suivre, recentrer } = useParallaxe();
  const cache = visible ? '' : ' est-cache';

  // le fond est une image CSS : sans ça le navigateur ne la découvre qu'après avoir lu la feuille de style
  preload(banniere, { as: 'image', fetchPriority: 'high' });
  return (
    <>
      <section ref={refSection} className={`bo-game-hero${cache}`} style={{ '--bo-gh-bg': `url(${banniere})` }}
        onMouseMove={suivre} onMouseLeave={recentrer}>
        <Plans plan={plan} />
      </section>
      {/* Pétales hors de la section : calque à part, au-dessus du header (voir .bo-game-hero__calque-petales) */}
      <div className={`bo-game-hero__calque-petales${cache}`} aria-hidden="true">
        <Plan {...plan} profondeur={1.5} className="bo-game-hero__petals"><img src={`${HERO}/petales.webp`} alt="" /></Plan>
      </div>
    </>
  );
}

function Plans({ plan }) {
  const { t } = useI18n();

  return (
    <>
      <Plan {...plan} profondeur={0.15} vitesse={0.45} className="bo-game-hero__bgwrap"><div className="bo-game-hero__bg" /></Plan>
      <div className="bo-game-hero__vignette" />
      <Plan {...plan} profondeur={0.3} vitesse={0.32} className="bo-game-hero__michael">
        <img src={`${HERO}/michael.webp`} alt={t.jeux.michaelAlt} />
      </Plan>
      <Plan {...plan} profondeur={0.45} vitesse={0.22} className="bo-game-hero__logo-wrap">
        <h1><img className="bo-game-hero__logo" src={logo} alt="DawnFall — Flowers & Thorns" /></h1>
      </Plan>
      <Plan {...plan} profondeur={1} balise="img" className="bo-game-hero__fg is-left" src={`${HERO}/premier-plan-tulipes.webp`} alt="" aria-hidden="true" />
      <Plan {...plan} profondeur={1.2} balise="img" className="bo-game-hero__fg is-right" src={`${HERO}/premier-plan-ronces.webp`} alt="" aria-hidden="true" />
    </>
  );
}

// Un plan qui suit la souris selon sa profondeur : jusqu'à 25 px × profondeur en x et 15 px × profondeur en y.
// Au défilement, il descend moins vite que la page (vitesse : 0 = défile avec la page, 0.4 = reste nettement en arrière),
// comme la bannière de la page Studio : plus un plan est loin, plus il est lent → effet de profondeur.
function Plan({ profondeur, vitesse = 0, lisseX, lisseY, defil, balise = 'div', ...reste }) {
  const x = useTransform(lisseX, (v) => -v * profondeur * 50);
  const y = useTransform([lisseY, defil], ([v, s]) => -v * profondeur * 30 + s * vitesse);
  const Balise = balise === 'img' ? motion.img : motion.div;

  return <Balise style={{ x, y }} {...reste} />;
}

// Position de la souris lissée par un ressort, et défilement de la page (au-delà de 1200 px, le hero est sorti de l'écran).
// Suit la souris seulement au-dessus du hero ; en sortant, les plans reviennent doucement au centre.
function useParallaxe() {
  const reduit = useReducedMotion();
  const sourisX = useMotionValue(0);
  const sourisY = useMotionValue(0);
  const lisseX = useSpring(sourisX, RESSORT);
  const lisseY = useSpring(sourisY, RESSORT);
  const { scrollY } = useScroll();
  const defil = useTransform(scrollY, (s) => (reduit ? 0 : Math.min(s, 1200)));
  const suivre = (e) => {
    if (!reduit) {
      sourisX.set(e.clientX / innerWidth - 0.5);
      sourisY.set(e.clientY / innerHeight - 0.5);
    }
  };
  const recentrer = () => {
    sourisX.set(0);
    sourisY.set(0);
  };

  return { plan: { lisseX, lisseY, defil }, suivre, recentrer };
}
