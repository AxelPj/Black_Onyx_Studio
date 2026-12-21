'use client';

import Button from '../commun/Button';
import { useCallback, useEffect, useRef, useState } from 'react';
import { jouerSon } from '../commun/son';
import { useIntroTimeline } from './useIntroTimeline';
import HeroBackground from './HeroBackground';
import { useI18n } from '@/lib/useI18n';

const gifTitre = '/intro/intro-titre.gif';
const finalFrame = '/intro/intro-final.webp';
const ronces = '/accueil/ronces-hero.webp';
// Ordre de pousse des ronces (chacune depuis sa racine, avec son propre départ)
const croissance = '/accueil/ronces-hero-croissance.png';
// Dessin du personnage à gauche, et son ordre de pousse (les traits se dessinent du bas vers le haut)
const dessin = '/accueil/dessin-hero.webp';
const dessinCroissance = '/accueil/dessin-hero-croissance.png';
// Son du logo liquide, lancé avec l'animation du titre
const sonLogo = '/audio/intro-logo.m4a';
const EVENEMENTS = ['pointerdown', 'keydown', 'touchstart'];

// Le GIF du titre est joué dans un <canvas>, sur la même horloge que le remplissage (voir useIntroTimeline).
export default function HeroIntro() {
  const { t } = useI18n();
  const primary = { label: t.accueil.decouvrirDawnfall, href: '#dawnfall' };
  const secondary = { label: t.accueil.leStudio, href: '#studio' };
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

  // Dessin du personnage : pas sur téléphone (≤ 800 px, comme HeroBackground.css), où il n'est même pas téléchargé.
  // null tant qu'on ne sait pas (rendu serveur) : rien n'est chargé avant de connaître la largeur.
  const [avecDessin, setAvecDessin] = useState(null);
  useEffect(() => {
    const mq = matchMedia('(max-width: 800px)');
    const maj = () => setAvecDessin(!mq.matches);
    maj();
    mq.addEventListener('change', maj);
    return () => mq.removeEventListener('change', maj);
  }, []);

  useEffect(() => { if (done) arreterAttente(); }, [done, arreterAttente]);
  useEffect(() => arreterAttente, [arreterAttente]);

  return (
    <div ref={rootRef} className="intro">
      <div className="intro__remplissage" aria-hidden="true" style={{ clipPath: fill.clipPath }}>
        <HeroBackground play={done} done={staticFinal} ronces={ronces} croissance={croissance}
          dessin={avecDessin ? dessin : null} dessinCroissance={dessinCroissance} />
      </div>

      {/* La ronce vers la section Studio est la découpe du haut de cette section (StudioSection.jsx) */}

      <section className="intro__contenu" aria-label={t.accueil.introAria}>
        {/* le titre animé est un canvas : le nom du studio en texte pour les moteurs de recherche */}
        <h1 className="sr-only">Black Onyx Studio</h1>
        <div ref={gifBoxRef} className="intro__titre-anime">
          {staticFinal ? (
            <img className="pixel-net" src={finalFrame} alt="Black Onyx Studio" />
          ) : (
            <canvas
              ref={canvasRef}
              className="pixel-net"
              role="img"
              aria-label={t.accueil.titreAnimeAria}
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
