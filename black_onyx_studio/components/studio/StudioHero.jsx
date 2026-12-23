'use client';

import { preload } from 'react-dom';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import './StudioHero.css';
import PersosSol from '../commun/PersosSol';
import { PLANCHE } from '../commun/persosPlaces';

const HERO = '/studio/hero';
const fond = `${HERO}/fond.webp`;

// Bannière du haut de la page « Notre histoire » : paysage de DawnFall avec les personnages animés sur le sol, et titre fixe qui s'efface au défilement.
// Au défilement, le paysage descend moins vite que la page (0,4 × le défilement) : léger effet de profondeur.
// Il ne suit pas la souris.
export default function StudioHero({ titre }) {
  const reduit = useReducedMotion();
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, (s) => (reduit ? 0 : Math.min(s, 1200) * 0.4));
  // Le titre s'efface en descendant (invisible après 400 px de défilement)
  const opaciteTitre = useTransform(scrollY, [0, 400], [1, reduit ? 1 : 0]);

  preload(fond, { as: 'image', fetchPriority: 'high' });
  preload(PLANCHE.src, { as: 'image' });
  return (
    <section className="studio-hero" aria-labelledby="studio-hero-t">
      <motion.div className="studio-hero__fond" style={{ y }}>
        <img src={fond} alt="" aria-hidden="true" />
        {/* Personnages animés, posés sur le sol du paysage (dans le même plan : ils bougent avec lui) */}
        <PersosSol />
      </motion.div>
      {/* Titre simple, au premier plan (sans parallaxe), qui s'efface quand on descend */}
      <motion.div className="studio-hero__titre-boite" style={{ opacity: opaciteTitre }}>
        <h1 id="studio-hero-t" className="studio-hero__titre">{titre[0]} <span>{titre[1]}</span></h1>
      </motion.div>
    </section>
  );
}
