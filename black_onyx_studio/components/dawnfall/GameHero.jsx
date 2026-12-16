'use client';

import { useEffect, useRef } from 'react';
import './GameHero.css';

const banner = '/dawnfall/banniere-dawnfall.webp';
const logo = '/dawnfall/dawnfall-logo.webp';
const tulipes = '/dawnfall/premier-plan-tulipes.webp';
// Ronces détourées de l'accueil (même image que HeroIntro.jsx, mieux découpée)
const ronces = '/accueil/ronces-hero.webp';

/**
 * Hero banner de la page du jeu DawnFall.
 * 3 plans : bannière floue en fond (zoom lent) → logo DawnFall au centre (flotte) →
 * tulipes et ronces nettes au premier plan. Chaque plan bouge avec la souris selon sa profondeur.
 */
export default function GameHero() {
  const root = useRef(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const layers = [...root.current.querySelectorAll('[data-depth]')];
    let mx = 0, my = 0, cx = 0, cy = 0, raf = 0;
    const onMove = (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; };
    const loop = () => {
      cx += (mx - cx) * 0.06; cy += (my - cy) * 0.06;
      layers.forEach((el) => {
        const d = +el.dataset.depth;
        el.style.transform = `translate(${(-cx * d * 50).toFixed(1)}px, ${(-cy * d * 30).toFixed(1)}px)`;
      });
      raf = requestAnimationFrame(loop);
    };
    addEventListener('mousemove', onMove);
    loop();
    return () => { removeEventListener('mousemove', onMove); cancelAnimationFrame(raf); };
  }, []);

  return (
    <section ref={root} className="bo-game-hero" style={{ '--bo-gh-bg': `url(${banner})` }}>
      <div className="bo-game-hero__bgwrap" data-depth=".4"><div className="bo-game-hero__bg" /></div>
      <div className="bo-game-hero__vignette" />
      <div className="bo-game-hero__logo-wrap" data-depth=".65">
        <img className="bo-game-hero__logo" src={logo} alt="DawnFall — Flowers & Thorns" />
      </div>
      <img className="bo-game-hero__fg is-left" src={tulipes} alt="" aria-hidden="true" data-depth="1" />
      <img className="bo-game-hero__fg is-right" src={ronces} alt="" aria-hidden="true" data-depth="1.2" />
    </section>
  );
}
