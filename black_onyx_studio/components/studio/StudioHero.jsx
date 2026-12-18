'use client';

import { preload } from 'react-dom';
import { useEffect } from 'react';
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import './StudioHero.css';

const HERO = '/studio/hero';
const fond = `${HERO}/fond.webp`;
// Les 3 rangées de la planche de personnages, du fond vers l'avant (pixel art à l'échelle 1, comme le paysage ;
// tailles et places dans StudioHero.css). d : suit plus la souris ; vitesse : reste plus en arrière au défilement
const RANGEES = [
  { src: `${HERO}/persos-1.webp`, d: 0.35, vitesse: 0.22, cls: 'is-fond' },
  { src: `${HERO}/persos-2.webp`, d: 0.6, vitesse: 0.12, cls: 'is-milieu' },
  { src: `${HERO}/persos-3.webp`, d: 0.9, vitesse: 0.04, cls: 'is-devant' },
];
const RESSORT = { stiffness: 50, damping: 20 };

// Un plan : suit la souris selon sa profondeur d (comme le hero de la page Jeux) et descend moins vite que la page
// au défilement (vitesse : 0 = défile avec la page, 0.4 = reste nettement en arrière) → effet de profondeur.
function Plan({ d, vitesse, souris, scrollY, as = 'div', ...props }) {
  const x = useTransform(souris.x, (v) => -v * d * 50);
  const y = useTransform([souris.y, scrollY], ([m, s]) => -m * d * 30 + s * vitesse);
  const Balise = as === 'img' ? motion.img : as === 'h1' ? motion.h1 : motion.div;
  return <Balise style={{ x, y }} {...props} />;
}

// Bannière du haut de la page « Notre histoire » : paysage de DawnFall, personnages en 3 rangées et titre, en parallaxe.
export default function StudioHero({ titre }) {
  preload(fond, { as: 'image', fetchPriority: 'high' });
  const reduit = useReducedMotion();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const souris = { x: useSpring(mx, RESSORT), y: useSpring(my, RESSORT) };
  const { scrollY: brut } = useScroll();
  const scrollY = useTransform(brut, (s) => (reduit ? 0 : Math.min(s, 1200)));
  const opaciteTitre = useTransform(brut, [0, 400], [1, reduit ? 1 : 0]);

  useEffect(() => {
    if (reduit) return undefined;
    const suivre = (e) => { mx.set(e.clientX / innerWidth - 0.5); my.set(e.clientY / innerHeight - 0.5); };
    addEventListener('mousemove', suivre);
    return () => removeEventListener('mousemove', suivre);
  }, [reduit, mx, my]);

  const p = { souris, scrollY };
  return (
    <section className="studio-hero" aria-labelledby="studio-hero-t">
      <Plan {...p} d={0.12} vitesse={0.4} className="studio-hero__fond">
        <img src={fond} alt="" aria-hidden="true" />
      </Plan>
      <motion.div className="studio-hero__titre-boite" style={{ opacity: opaciteTitre }}>
        <Plan {...p} d={0.25} vitesse={0.5} as="h1" id="studio-hero-t" className="studio-hero__titre">
          {titre[0]} <span>{titre[1]}</span>
        </Plan>
      </motion.div>
      {RANGEES.map((r) => (
        <Plan key={r.src} {...p} d={r.d} vitesse={r.vitesse} as="img" src={r.src} alt="" aria-hidden="true"
          className={`studio-hero__persos ${r.cls}`} />
      ))}
    </section>
  );
}
