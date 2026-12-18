'use client';

import { useEffect, useRef, useState } from 'react';
import { PERSOS, PLANCHE } from './persosPlaces';
import './PersosSol.css';

// Personnages de DawnFall animés, éparpillés sur le sol d'un décor 480 × 270 (paysage du Studio, forêt de Soutiens :
// même scène, même chemin). À mettre dans le plan du décor ; le parent fixe --s, --ox et --oy (voir PersosSol.css).
// Animations en pause quand le décor est hors de l'écran.
// scene : 'soutiens' pour prendre les places propres à la section Soutiens quand un personnage en a (persosPlaces.js).
export default function PersosSol({ className = '', scene = null }) {
  // du fond vers l'avant (y croissant) : ceux de devant passent par-dessus
  const persos = PERSOS.map((q) => {
    const [x, y] = (scene && q[scene]) || [q.x, q.y];
    return { ...q, x, y };
  }).sort((a, b) => a.y - b.y);

  const ref = useRef(null);
  const [cache, setCache] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => setCache(!e.isIntersecting));
    obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`persos-sol${cache ? ' est-cache' : ''} ${className}`}
      aria-hidden="true"
      style={{ '--planche': `url(${PLANCHE.src})`, '--pl': PLANCHE.l, '--ph': PLANCHE.h }}
    >
      {persos.map((q) => (
        <span
          key={q.nom}
          className={`persos-sol__perso${q.nom === 'wonder' ? ' is-wonder' : ''}`}
          style={{
            '--x': q.x, '--y': q.y, '--l': q.l, '--h': q.h, '--centre': q.centre, '--fy': q.fy, '--n': q.n,
            '--duree': `${q.duree}ms`, '--decalage': `-${q.decalage}ms`,
          }}
        />
      ))}
    </div>
  );
}
