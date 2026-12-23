'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import './CharacterCarousel.css';
import { useI18n } from '@/lib/useI18n';

const CARTES = '/dawnfall/personnages';
// Flèche en ronces du bouton « remonter en haut » (ScrollToTop), tournée vers la gauche / la droite
const FLECHE = '/commun/fleche-haut.webp';

/* Ordre d'affichage = ordre de ce tableau */
export const PERSONNAGES = [
  { nom: 'Michael', titre: 'The Protagonist', src: `${CARTES}/michael.webp` },
  { nom: 'Lily & Pierre', titre: 'The Florists', src: `${CARTES}/lily-pierre.webp` },
  { nom: 'Alexander', titre: 'The Hero in Training', src: `${CARTES}/alexander.webp` },
  { nom: 'Melinda', titre: 'The Beekeeper', src: `${CARTES}/melinda.webp` },
  { nom: 'Wonder', titre: 'The Ray of Sunshine', src: `${CARTES}/wonder.webp` },
  { nom: 'Innocent', titre: 'The High Priest', src: `${CARTES}/innocent.webp` },
  { nom: 'Eleanor', titre: 'The Acolyte', src: `${CARTES}/eleanor.webp` },
  { nom: 'Bertil', titre: 'The Troublemaker', src: `${CARTES}/bertil.webp` },
  { nom: 'Ashley', titre: 'The Gloom Child', src: `${CARTES}/ashley.webp` },
  { nom: 'Falk', titre: 'The Crafty Youth', src: `${CARTES}/falk.webp` },
  { nom: 'Evrard', titre: 'The Lumberjack', src: `${CARTES}/evrard.webp` },
  { nom: 'Morgane', titre: 'Failed Mage-Archeologist', src: `${CARTES}/morgane.webp` },
  { nom: 'Conrad', titre: 'The Burgomaster', src: `${CARTES}/conrad.webp` },
];

export default function CharacterCarousel({ personnages = PERSONNAGES, titre = null, embleme = '/dawnfall/embleme-histoire.svg', defilementAuto = 6000 }) {
  const t = useI18n().t.jeux;
  const titreAffiche = titre ?? t.personnagesTitre;
  const refSection = useRef(null);
  const proche = useProche(refSection);
  const [enPause, setEnPause] = useState(false);
  const carrousel = useCarrousel(personnages.length, enPause ? 0 : defilementAuto);
  const [glisse, gestes] = useGlisser(carrousel.suivant, carrousel.precedent);

  return (
    <section ref={refSection} className="bo-chars" aria-roledescription={t.carrousel} aria-label={titreAffiche}
      tabIndex={0} onKeyDown={(e) => auClavier(e, carrousel)}
      onMouseEnter={() => setEnPause(true)} onMouseLeave={() => setEnPause(false)}
      onFocus={() => setEnPause(true)} onBlur={() => setEnPause(false)}>
      {embleme && <img loading="lazy" className="df-embleme apparition" src={embleme} alt="" aria-hidden="true" />}
      {titreAffiche && <h2 className="bo-chars__heading df-cadre-titre">{titreAffiche}</h2>}
      <Scene personnages={personnages} carrousel={carrousel} glisse={glisse} gestes={gestes} proche={proche} />
      <Navigation personnage={personnages[carrousel.courant]} carrousel={carrousel} />
      <Points personnages={personnages} carrousel={carrousel} />
    </section>
  );
}

function Scene({ personnages, carrousel, glisse, gestes, proche }) {
  return (
    <div className="bo-chars__stage" {...gestes}>
      {personnages.map((p, i) => (
        <Carte key={p.nom} personnage={p} indice={i} carrousel={carrousel} glisse={glisse} proche={proche} />
      ))}
    </div>
  );
}

function Carte({ personnage, indice, carrousel, glisse, proche }) {
  const { courant, ancien, total, aller } = carrousel;
  const d = distance(indice, courant, total); // distance circulaire la plus courte
  const a = Math.abs(d);
  const approche = a < Math.abs(distance(indice, ancien, total)); // la carte qui s'approche du centre attend que celle de devant soit partie

  return (
    <button type="button" className="bo-chars__card"
      aria-label={`${personnage.nom}, ${personnage.titre}`} aria-current={d === 0}
      tabIndex={d === 0 ? 0 : -1}
      onClick={() => {
        if (!glisse.current?.deplace) {
          aller(indice);
        }
      }}
      style={styleCarte(d, a, approche)}>
      <img loading={proche ? 'eager' : 'lazy'} src={personnage.src} alt="" draggable="false" />
    </button>
  );
}

function styleCarte(d, a, approche) {
  return {
    '--d': d, '--a': Math.min(a, 4), '--rot': `${-Math.sign(d) * Math.min(a, 1) * 48}deg`,
    zIndex: 100 - a,
    '--delay': approche ? '.32s' : '0s',
    opacity: a > 3 ? 0 : 1,
    visibility: a > 3 ? 'hidden' : 'visible', // cachée : plus dessinée du tout
    pointerEvents: a > 3 ? 'none' : 'auto',
  };
}

function distance(i, courant, total) {
  let d = i - courant;

  if (d > total / 2) {
    d -= total;
  }
  if (d < -total / 2) {
    d += total;
  }
  return d;
}

function Navigation({ personnage, carrousel }) {
  const t = useI18n().t.jeux;

  return (
    <div className="bo-chars__nav">
      <button type="button" className="bo-chars__arrow" onClick={carrousel.precedent} aria-label={t.precedent}><img loading="lazy" src={FLECHE} alt="" style={{ rotate: '-90deg' }} /></button>
      <p className="bo-chars__name" aria-live="polite">
        <strong>{personnage.nom}</strong><span>{personnage.titre}</span>
      </p>
      <button type="button" className="bo-chars__arrow" onClick={carrousel.suivant} aria-label={t.suivant}><img loading="lazy" src={FLECHE} alt="" style={{ rotate: '90deg' }} /></button>
    </div>
  );
}

function Points({ personnages, carrousel }) {
  return (
    <div className="bo-chars__dots">
      {personnages.map((p, i) => (
        <button key={p.nom} type="button" className={i === carrousel.courant ? 'is-on' : ''}
          onClick={() => carrousel.aller(i)} aria-label={p.nom} />
      ))}
    </div>
  );
}

function auClavier(e, { suivant, precedent }) {
  if (e.key === 'ArrowRight') {
    e.preventDefault();
    suivant();
  }
  if (e.key === 'ArrowLeft') {
    e.preventDefault();
    precedent();
  }
}

// Position courante, position précédente (pour séquencer l'animation) et défilement automatique (delai en ms, 0 = arrêté)
function useCarrousel(total, delai) {
  const [courant, setCourant] = useState(0);
  const [suivi, setSuivi] = useState({ courant: 0, ancien: 0 });
  const aller = useCallback((i) => setCourant(((i % total) + total) % total), [total]);
  const suivant = useCallback(() => setCourant((c) => (c + 1) % total), [total]);
  const precedent = useCallback(() => setCourant((c) => (c - 1 + total) % total), [total]);

  // state ajusté au rendu : une ref ne se lit pas pendant le rendu
  if (suivi.courant !== courant) {
    setSuivi({ courant, ancien: suivi.courant });
  }
  useEffect(() => {
    if (!delai || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return undefined;
    }
    const minuteur = setInterval(suivant, delai);

    return () => clearInterval(minuteur);
  }, [delai, suivant]);
  return { courant, ancien: suivi.ancien, total, aller, suivant, precedent };
}

// Glisser la souris ou le doigt de plus de 60 px change de carte ; un clic après un glisser ne sélectionne rien
function useGlisser(suivant, precedent) {
  const glisse = useRef(null);
  const relacher = () => {
    setTimeout(() => {
      glisse.current = null;
    }, 0);
  };
  const gestes = {
    onPointerDown: (e) => {
      glisse.current = { x: e.clientX, deplace: false };
    },
    onPointerMove: (e) => deplacer(e, glisse, suivant, precedent),
    onPointerUp: relacher,
    onPointerLeave: relacher,
  };

  return [glisse, gestes];
}

function deplacer(e, glisse, suivant, precedent) {
  const dx = glisse.current ? e.clientX - glisse.current.x : 0;

  if (Math.abs(dx) > 60) {
    (dx < 0 ? suivant : precedent)();
    glisse.current = { x: e.clientX, deplace: true };
  }
}

// Portraits : rien à l'ouverture de la page, puis tous d'un coup quand la section approche
// (en lazy un par un, une carte qui entre dans le carrousel arrive vide un instant)
function useProche(refSection) {
  const [proche, setProche] = useState(false);

  useEffect(() => {
    const observateur = new IntersectionObserver(([entree]) => {
      if (entree.isIntersecting) {
        setProche(true);
        observateur.disconnect();
      }
    }, { rootMargin: '800px 0px' });

    observateur.observe(refSection.current);
    return () => observateur.disconnect();
  }, [refSection]);
  return proche;
}
