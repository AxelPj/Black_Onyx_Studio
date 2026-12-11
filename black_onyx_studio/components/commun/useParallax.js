'use client';

import { useRef } from 'react';
import { useReducedMotion, useScroll, useTransform } from 'motion/react';

/**
 * Parallaxe : une image plus haute que son cadre glisse verticalement selon le défilement.
 * amplitude 0.25 = l'image glisse d'au plus 25 % de la hauteur du cadre (sa marge en CSS : top -25 %, height 150 %).
 * Rien si l'utilisateur réduit les animations.
 * Renvoie [ref à poser sur le cadre, y à poser en style sur l'image (motion.img / motion.div)].
 */
export default function useParallax(amplitude = 0.25) {
  const ref = useRef(null);
  const reduit = useReducedMotion();
  // 0 quand le cadre entre par le bas de l'écran, 1 quand il sort par le haut
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const max = reduit ? 0 : (amplitude / 1.5) * 100; // en % de l'image, qui fait 150 % du cadre
  const y = useTransform(scrollYProgress, [0, 1], [`${-max}%`, `${max}%`]);
  return [ref, y];
}
