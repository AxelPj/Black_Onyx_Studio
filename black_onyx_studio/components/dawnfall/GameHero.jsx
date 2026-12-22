'use client';

import { preload } from 'react-dom';
import { useRef } from 'react';
import { motion, useInView, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import './GameHero.css';
import { useI18n } from '@/lib/useI18n';

// Plans du hero (public/dawnfall/hero) et logo du site
const HERO = '/dawnfall/hero';
// déjà floutée et assombrie (blur 2px, luminosité 0,5, saturation 0,9) : pas de flou CSS recalculé à chaque image du zoom
const banner = `${HERO}/banniere-dawnfall-fond-floue.webp`;
const logo = '/dawnfall/dawnfall-logo.webp';

// Lissage du suivi de la souris (équivalent de l'ancien rattrapage de 6 % par image)
const RESSORT = { stiffness: 50, damping: 20 };

// Un plan qui suit la souris selon sa profondeur d : jusqu'à 25 px × d en x et 15 px × d en y.
// Au défilement, il descend moins vite que la page (vitesse : 0 = défile avec la page, 0.4 = reste nettement en arrière),
// comme la bannière de la page Studio : plus un plan est loin, plus il est lent → effet de profondeur.
function Plan({ d, vitesse = 0, sx, sy, defil, as = 'div', ...props }) {
  const x = useTransform(sx, (v) => -v * d * 50);
  const y = useTransform([sy, defil], ([v, s]) => -v * d * 30 + s * vitesse);
  const Balise = as === 'img' ? motion.img : motion.div;
  return <Balise style={{ x, y }} {...props} />;
}

// Plans du fond vers l'avant : bannière floue → Michael → logo → tulipes et ronces → pétales (par-dessus le header).
// Recalculé seulement quand la souris bouge ou que la page défile, rien si les animations sont réduites.
export default function GameHero() {
  // le fond est une image CSS : sans ça le navigateur ne la découvre qu'après avoir lu la feuille de style
  preload(banner, { as: 'image', fetchPriority: 'high' });
  const { t } = useI18n();
  const reduit = useReducedMotion();
  const ref = useRef(null);
  const visible = useInView(ref); // hors écran : animations en pause
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, RESSORT);
  const sy = useSpring(my, RESSORT);
  const { scrollY } = useScroll();
  const defil = useTransform(scrollY, (s) => (reduit ? 0 : Math.min(s, 1200))); // au-delà, le hero est sorti de l'écran

  // suit la souris seulement au-dessus du hero ; en sortant, les plans reviennent doucement au centre
  const suivre = (e) => { if (!reduit) { mx.set(e.clientX / innerWidth - 0.5); my.set(e.clientY / innerHeight - 0.5); } };
  const recentrer = () => { mx.set(0); my.set(0); };

  const plan = { sx, sy, defil };
  return (
    <>
    <section ref={ref} className={`bo-game-hero${visible ? '' : ' est-cache'}`} style={{ '--bo-gh-bg': `url(${banner})` }}
      onMouseMove={suivre} onMouseLeave={recentrer}>
      <Plan {...plan} d={0.15} vitesse={0.45} className="bo-game-hero__bgwrap"><div className="bo-game-hero__bg" /></Plan>
      <div className="bo-game-hero__vignette" />
      <Plan {...plan} d={0.3} vitesse={0.32} className="bo-game-hero__michael">
        <img src={`${HERO}/michael.webp`} alt={t.jeux.michaelAlt} />
      </Plan>
      <Plan {...plan} d={0.45} vitesse={0.22} className="bo-game-hero__logo-wrap">
        <h1><img className="bo-game-hero__logo" src={logo} alt="DawnFall — Flowers & Thorns" /></h1>
      </Plan>
      <Plan {...plan} d={1} as="img" className="bo-game-hero__fg is-left" src={`${HERO}/premier-plan-tulipes.webp`} alt="" aria-hidden="true" />
      <Plan {...plan} d={1.2} as="img" className="bo-game-hero__fg is-right" src={`${HERO}/premier-plan-ronces.webp`} alt="" aria-hidden="true" />
    </section>
    {/* Pétales hors de la section : calque à part, au-dessus du header (voir .bo-game-hero__calque-petales) */}
    <div className={`bo-game-hero__calque-petales${visible ? '' : ' est-cache'}`} aria-hidden="true">
      <Plan {...plan} d={1.5} className="bo-game-hero__petals">
        <img src={`${HERO}/petales.webp`} alt="" />
      </Plan>
    </div>
    </>
  );
}
