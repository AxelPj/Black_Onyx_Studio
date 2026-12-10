'use client';

import Button from '../commun/Button';
import { useCallback, useEffect, useRef } from 'react';
import { jouerSon } from '../commun/son';
import { useIntroTimeline } from './useIntroTimeline';
import HeroBackground from './HeroBackground';
import SeparateurRonces from './SeparateurRonces';

const gifTitre = '/intro/intro-titre.gif';
const finalFrame = '/intro/intro-final.webp';
const ronces = '/accueil/ronces-hero.webp';
// Ordre de pousse des ronces (chacune depuis sa racine, avec son propre départ)
const croissance = '/accueil/ronces-hero-croissance.png';
// Son du logo liquide, lancé avec l'animation du titre
const sonLogo = '/audio/intro-logo.m4a';
const EVENEMENTS = ['pointerdown', 'keydown', 'touchstart'];

/**
 * Section 1 — Intro.
 * Page noire : le titre « Black Onyx Studio » apparaît, puis l'orangé monte de bas en haut pendant que
 * le titre se vide. Une fois la page pleine, le fond (dégradé + ronces qui poussent) apparaît en même temps que les boutons (HeroBackground).
 * Les boutons apparaissent à la fin.
 * Le GIF est joué dans un <canvas> sur la même horloge que le remplissage (voir useIntroTimeline).
 */
export default function HeroIntro({
  primary = { label: 'Découvrir DawnFall', href: '#dawnfall' },
  secondary = { label: 'Le studio', href: '#studio' },
}) {
  const rootRef = useRef(null);
  const gifBoxRef = useRef(null);
  const canvasRef = useRef(null);
  const enAttenteRef = useRef(null); // écouteur posé si le navigateur a bloqué le son

  // Le navigateur bloque souvent le son avant toute interaction : dans ce cas, le son part
  // au premier clic / toucher / touche, tant que l'animation n'est pas finie.
  const arreterAttente = useCallback(() => {
    const f = enAttenteRef.current;
    if (f) EVENEMENTS.forEach((e) => window.removeEventListener(e, f));
    enAttenteRef.current = null;
  }, []);
  const lancerSon = useCallback(() => {
    arreterAttente();
    jouerSon(sonLogo).catch(() => {
      const f = () => { arreterAttente(); jouerSon(sonLogo).catch(() => {}); };
      enAttenteRef.current = f;
      EVENEMENTS.forEach((e) => window.addEventListener(e, f, { once: true }));
    });
  }, [arreterAttente]);

  const { fill, done, staticFinal } = useIntroTimeline(gifTitre, { rootRef, gifBoxRef, canvasRef, onStart: lancerSon });

  useEffect(() => { if (done) arreterAttente(); }, [done, arreterAttente]);
  useEffect(() => arreterAttente, [arreterAttente]);

  return (
    <div ref={rootRef} className="intro">
      <div className="intro__remplissage" aria-hidden="true" style={{ clipPath: fill.clipPath }}>
        <HeroBackground play={done} done={staticFinal} ronces={ronces} croissance={croissance} />
      </div>

      {/* Séparateur vers la section Studio : le brun du studio (#3a2f26 = --couleur-brun) monte dans le hero, bordé de ronces,
          au ras du bord à gauche et en diagonale jusqu'à 200 px de haut à droite (sous les boutons au centre). */}
      <SeparateurRonces position="bas" couleur="#3a2f26" ligne={[[0, 4], [900, 24], [1440, 200]]} hauteur={240} graine={3} />

      <section className="intro__contenu" aria-label="Introduction">
        <div ref={gifBoxRef} className="intro__titre-anime">
          {staticFinal ? (
            <img className="pixel-net" src={finalFrame} alt="Black Onyx Studio" />
          ) : (
            <canvas
              ref={canvasRef}
              className="pixel-net"
              role="img"
              aria-label="Black Onyx Studio : le titre se vide et la page se remplit d’orangé"
            />
          )}
          {/* Effet de lumière sur le titre (bandes crème / lavande), avec le fond et les boutons */}
          <div className={`intro__lumiere ${done ? 'est-visible' : ''}`} aria-hidden="true" />
        </div>
        <div className={`intro__boutons ${done ? 'est-visible' : ''}`}>
          <Button variant="dark" href={primary.href}>{primary.label}</Button>
          <Button variant="gold" href={secondary.href}>{secondary.label}</Button>
        </div>
      </section>
    </div>
  );
}
