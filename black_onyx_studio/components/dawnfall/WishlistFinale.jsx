'use client';

import { useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'motion/react';
import PersosSol from '../commun/PersosSol'; // personnages animés sur le chemin de la forêt
import './WishlistFinale.css';
import { useI18n } from '@/lib/useI18n';

// décor du jeu (pixel art 480 × 270, agrandi en CSS)
const foret = '/dawnfall/foret.webp';
const COURBE = [0.22, 1, 0.36, 1];

// Kickstarter et Steam pas encore ouverts : bandeau « bientôt disponible » à la place des boutons (remettre des Button avec les vrais liens à l'ouverture)

// Inspiré du « Scroll Zoom Hero » de motion.dev mais en automatique : dès que la section arrive à l'écran,
// le petit bout de forêt du milieu grossit jusqu'au plein écran, puis le titre et les boutons apparaissent par-dessus.
//   1. on arrive : on ne voit qu'un petit morceau de la forêt, au centre
//   2. la fenêtre grossit de tous les côtés jusqu'au plein écran (1,8 s)
//   3. la forêt reste : un voile sombre arrive et le titre et les boutons apparaissent
export default function WishlistFinale({ embleme = null /* image au-dessus du titre (ex. la balance) */ }) {
  const t = useI18n().t.jeux;
  const refSection = useRef(null);
  const reduit = useReducedMotion();
  // l'animation se lance toute seule quand la section est presque entièrement à l'écran (80 %, une seule fois)
  const enVue = useInView(refSection, { once: true, amount: 0.8 });
  const visible = useInView(refSection); // pluie en pause hors écran
  const actif = enVue || reduit;

  return (
    <section ref={refSection} className={`bo-wish${visible ? '' : ' est-cache'}`} aria-label={t.liensAria}>
      <div className="bo-wish__stage">
        <Fenetre actif={actif} reduit={reduit} />
        <Contenu actif={actif} reduit={reduit} embleme={embleme} />
      </div>
    </section>
  );
}

function transitionFin(reduit, delai) {
  return reduit ? { duration: 0 } : { duration: 0.8, ease: COURBE, delay: delai };
}

function Fenetre({ actif, reduit }) {
  const transition = reduit ? { duration: 0 } : { duration: 1.8, ease: COURBE };

  return (
    <motion.div className="bo-wish__window" aria-hidden="true"
      initial={{ clipPath: 'inset(36% 36% 36% 36% round 14px)' }}
      animate={actif ? { clipPath: 'inset(0% 0% 0% 0% round 0px)' } : undefined}
      transition={transition}>
      <motion.div className="bo-wish__bg"
        initial={{ scale: 1.25 }} animate={actif ? { scale: 1 } : undefined} transition={transition}>
        <img loading="lazy" src={foret} alt="" />
        <PersosSol className="bo-wish__persos" scene="soutiens" />
        <div className="bo-wish__rain" />
      </motion.div>
      {/* voile sombre pour lire le titre et les boutons */}
      <motion.div className="bo-wish__veil"
        initial={{ opacity: 0 }} animate={actif ? { opacity: 1 } : undefined} transition={transitionFin(reduit, 1.4)} />
    </motion.div>
  );
}

// fin : titre et bandeau par-dessus la forêt
function Contenu({ actif, reduit, embleme }) {
  const t = useI18n().t.jeux;

  return (
    <motion.div className="bo-wish__content"
      initial={{ opacity: 0, y: 30 }} animate={actif ? { opacity: 1, y: 0 } : undefined} transition={transitionFin(reduit, 1.6)}
      style={{ pointerEvents: actif ? 'auto' : 'none' }}>
      {embleme && <img loading="lazy" className="df-embleme" src={embleme} alt="" aria-hidden="true" />}
      {/* Titre dans le cadre parchemin, comme « Histoire » et « Personnages » */}
      <h2 className="bo-wish__heading df-cadre-titre df-cadre-titre--long">{t.soutiens[0]}<span>{t.soutiens[1]}</span></h2>
      <p className="bo-wish__bandeau">
        <span className="bo-wish__bandeau-titre">{t.bientot}</span>
        <span className="bo-wish__bandeau-plateformes">{t.plateformes}</span>
      </p>
    </motion.div>
  );
}
