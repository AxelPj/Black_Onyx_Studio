'use client';

import Button from '../commun/Button';
import { useCallback, useEffect, useRef, useState } from 'react';
import { jouerSon } from '../commun/son';
import { useIntroTimeline } from './useIntroTimeline';
import HeroBackground from './HeroBackground';
import { useI18n } from '@/lib/useI18n';

const gifTitre = '/intro/intro-titre.gif';
const imageFinaleTitre = '/intro/intro-final.webp';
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
  const refRacine = useRef(null);
  const refBoiteGif = useRef(null);
  const refCanevas = useRef(null);
  const [lancerSon, arreterAttente] = useSonLogo();
  const intro = useIntroTimeline(gifTitre, { rootRef: refRacine, gifBoxRef: refBoiteGif, canvasRef: refCanevas, onStart: lancerSon });
  const { fill: remplissage, done: fini, staticFinal: imageFinale } = intro;

  useEffect(() => {
    if (fini) {
      arreterAttente();
    }
  }, [fini, arreterAttente]);

  return (
    <div ref={refRacine} className="intro">
      <Remplissage remplissage={remplissage} fini={fini} imageFinale={imageFinale} />

      {/* La ronce vers la section Studio est la découpe du haut de cette section (StudioSection.jsx) */}

      <ContenuIntro refBoite={refBoiteGif} refCanevas={refCanevas} imageFinale={imageFinale} fini={fini} />
    </div>
  );
}

function Remplissage({ remplissage, fini, imageFinale }) {
  const avecDessin = useAvecDessin();

  return (
    <div className="intro__remplissage" aria-hidden="true" style={{ clipPath: remplissage.clipPath }}>
      <HeroBackground joue={fini} fini={imageFinale} ronces={ronces} croissance={croissance}
        dessin={avecDessin ? dessin : null} dessinCroissance={dessinCroissance} />
    </div>
  );
}

function ContenuIntro({ refBoite, refCanevas, imageFinale, fini }) {
  const { t } = useI18n();

  return (
    <section className="intro__contenu" aria-label={t.accueil.introAria}>
      {/* le titre animé est un canvas : le nom du studio en texte pour les moteurs de recherche */}
      <h1 className="sr-only">Black Onyx Studio</h1>
      <TitreAnime refBoite={refBoite} refCanevas={refCanevas} imageFinale={imageFinale} fini={fini} />
      <div className={`intro__boutons ${fini ? 'est-visible' : ''}`}>
        <Button variante="sombre" href="#dawnfall">{t.accueil.decouvrirDawnfall}</Button>
        <Button variante="dore" href="#studio">{t.accueil.leStudio}</Button>
      </div>
    </section>
  );
}

function TitreAnime({ refBoite, refCanevas, imageFinale, fini }) {
  const { t } = useI18n();

  return (
    <div ref={refBoite} className="intro__titre-anime">
      {imageFinale
        ? <img className="pixel-net" src={imageFinaleTitre} alt="Black Onyx Studio" />
        : <canvas ref={refCanevas} className="pixel-net" role="img" aria-label={t.accueil.titreAnimeAria} />}
      {/* Effet de lumière sur le titre (bandes crème / lavande), avec le fond et les boutons */}
      <div className={`intro__lumiere ${fini ? 'est-visible' : ''}`} aria-hidden="true" />
    </div>
  );
}

// Le navigateur bloque souvent le son avant toute interaction : dans ce cas, le son part
// au premier clic / toucher / touche, tant que l'animation n'est pas finie.
function useSonLogo() {
  const refAttente = useRef(null); // écouteur posé si le navigateur a bloqué le son
  const arreterAttente = useCallback(() => {
    const ecouteur = refAttente.current;

    if (ecouteur) {
      EVENEMENTS.forEach((evenement) => window.removeEventListener(evenement, ecouteur));
    }
    refAttente.current = null;
  }, []);
  const lancerSon = useCallback(() => {
    arreterAttente();
    jouerSon(sonLogo).catch(() => attendreInteraction(refAttente, arreterAttente));
  }, [arreterAttente]);

  useEffect(() => arreterAttente, [arreterAttente]);
  return [lancerSon, arreterAttente];
}

function attendreInteraction(refAttente, arreterAttente) {
  const ecouteur = () => {
    arreterAttente();
    jouerSon(sonLogo).catch(() => {});
  };

  refAttente.current = ecouteur;
  EVENEMENTS.forEach((evenement) => window.addEventListener(evenement, ecouteur, { once: true }));
}

// Dessin du personnage : pas sur téléphone (≤ 800 px, comme HeroBackground.css), où il n'est même pas téléchargé.
// null tant qu'on ne sait pas (rendu serveur) : rien n'est chargé avant de connaître la largeur.
function useAvecDessin() {
  const [avecDessin, setAvecDessin] = useState(null);

  useEffect(() => {
    const requete = matchMedia('(max-width: 800px)');
    const mettreAJour = () => setAvecDessin(!requete.matches);

    mettreAJour();
    requete.addEventListener('change', mettreAJour);
    return () => requete.removeEventListener('change', mettreAJour);
  }, []);
  return avecDessin;
}
