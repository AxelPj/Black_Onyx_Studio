'use client';

import { useEffect, useRef, useState } from 'react';
import { PERSOS, PLANCHE } from './persosPlaces';
import './PersosSol.css';

// Personnages de DawnFall animés, éparpillés sur le sol d'un décor 480 × 270 (paysage du Studio, forêt de Soutiens :
// même scène, même chemin). À mettre dans le plan du décor ; le parent fixe --s, --ox et --oy (voir PersosSol.css).
// Animations en pause quand le décor est hors de l'écran.
// scene : 'soutiens' pour prendre les places propres à la section Soutiens quand un personnage en a (persosPlaces.js).
export default function PersosSol({ className = '', scene = null }) {
  const persos = placerPersos(scene);
  const refSol = useRef(null);
  const [cache, setCache] = useState(false);

  useEffect(() => {
    const observateur = new IntersectionObserver(([entree]) => setCache(!entree.isIntersecting));

    observateur.observe(refSol.current);
    return () => observateur.disconnect();
  }, []);

  return (
    <div
      ref={refSol}
      className={`persos-sol${cache ? ' est-cache' : ''} ${className}`}
      aria-hidden="true"
      style={{ '--planche': `url(${PLANCHE.src})`, '--pl': PLANCHE.l, '--ph': PLANCHE.h }}
    >
      {persos.map((perso) => (
        <span key={perso.nom} className={`persos-sol__perso${perso.nom === 'wonder' ? ' is-wonder' : ''}`} style={stylePerso(perso)} />
      ))}
    </div>
  );
}

// du fond vers l'avant (y croissant) : ceux de devant passent par-dessus
function placerPersos(scene) {
  const persos = PERSOS.map((perso) => {
    const [x, y] = (scene && perso[scene]) || [perso.x, perso.y];

    return { ...perso, x, y };
  });

  return persos.sort((a, b) => a.y - b.y);
}

function stylePerso(perso) {
  return {
    '--x': perso.x, '--y': perso.y, '--l': perso.l, '--h': perso.h, '--centre': perso.centre, '--fy': perso.fy, '--n': perso.n,
    '--duree': `${perso.duree}ms`, '--decalage': `-${perso.decalage}ms`,
  };
}
