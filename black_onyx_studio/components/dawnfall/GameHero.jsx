'use client';

import { preload } from 'react-dom';
import { useEffect } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react';
import './GameHero.css';
import { useI18n } from '@/lib/useI18n';

// Plans du hero (public/dawnfall/hero) et logo du site
const HERO = '/dawnfall/hero';
const banner = `${HERO}/banniere-dawnfall-fond.webp`;
const logo = '/dawnfall/dawnfall-logo.webp';

// Lissage du suivi de la souris (équivalent de l'ancien rattrapage de 6 % par image)
const RESSORT = { stiffness: 50, damping: 20 };

// Un plan qui suit la souris selon sa profondeur d : jusqu'à 25 px × d en x et 15 px × d en y.
function Plan({ d, sx, sy, as = 'div', ...props }) {
  const x = useTransform(sx, (v) => -v * d * 50);
  const y = useTransform(sy, (v) => -v * d * 30);
  const Balise = as === 'img' ? motion.img : motion.div;
  return <Balise style={{ x, y }} {...props} />;
}

// Plans du fond vers l'avant : bannière floue → Michael → logo → tulipes et ronces → pétales (par-dessus le header).
// Recalculé seulement quand la souris bouge, rien si les animations sont réduites.
export default function GameHero() {
  // le fond est une image CSS : sans ça le navigateur ne la découvre qu'après avoir lu la feuille de style
  preload(banner, { as: 'image', fetchPriority: 'high' });
  const { t } = useI18n();
  const reduit = useReducedMotion();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, RESSORT);
  const sy = useSpring(my, RESSORT);

  useEffect(() => {
    if (reduit) return undefined;
    const suivre = (e) => { mx.set(e.clientX / innerWidth - 0.5); my.set(e.clientY / innerHeight - 0.5); };
    addEventListener('mousemove', suivre);
    return () => removeEventListener('mousemove', suivre);
  }, [reduit, mx, my]);

  const plan = { sx, sy };
  return (
    <>
    <section className="bo-game-hero" style={{ '--bo-gh-bg': `url(${banner})` }}>
      <Plan {...plan} d={0.15} className="bo-game-hero__bgwrap"><div className="bo-game-hero__bg" /></Plan>
      <div className="bo-game-hero__vignette" />
      <Plan {...plan} d={0.3} className="bo-game-hero__michael">
        <img src={`${HERO}/michael.webp`} alt={t.jeux.michaelAlt} />
      </Plan>
      <Plan {...plan} d={0.45} className="bo-game-hero__logo-wrap">
        <img className="bo-game-hero__logo" src={logo} alt="DawnFall — Flowers & Thorns" />
      </Plan>
      <Plan {...plan} d={1} as="img" className="bo-game-hero__fg is-left" src={`${HERO}/premier-plan-tulipes.webp`} alt="" aria-hidden="true" />
      <Plan {...plan} d={1.2} as="img" className="bo-game-hero__fg is-right" src={`${HERO}/premier-plan-ronces.webp`} alt="" aria-hidden="true" />
    </section>
    {/* Pétales hors de la section : calque à part, au-dessus du header (voir .bo-game-hero__calque-petales) */}
    <div className="bo-game-hero__calque-petales" aria-hidden="true">
      <Plan {...plan} d={1.5} className="bo-game-hero__petals">
        <img src={`${HERO}/petales.webp`} alt="" />
      </Plan>
    </div>
    </>
  );
}
