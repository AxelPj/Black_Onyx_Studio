'use client';

import Button from '../commun/Button';
import { useEffect, useRef, useState } from 'react';
import { useIntroTimeline } from './useIntroTimeline';
import HeroBackground from './HeroBackground';
import { useI18n } from '@/lib/useI18n';

const gifTitre = '/intro/intro-titre.gif';
const imageFinaleTitre = '/intro/intro-final.webp';
const ronces = '/accueil/ronces-hero.webp';
const croissance = '/accueil/ronces-hero-croissance.png';
const dessin = '/accueil/dessin-hero.webp?v=2';
const dessinCroissance = '/accueil/dessin-hero-croissance.png?v=2';

// Le GIF du titre est joué dans un <canvas>, sur la même horloge que le remplissage (voir useIntroTimeline).
export default function HeroIntro() {
  const refRacine = useRef(null);
  const refBoiteGif = useRef(null);
  const refCanevas = useRef(null);
  const intro = useIntroTimeline(gifTitre, { rootRef: refRacine, gifBoxRef: refBoiteGif, canvasRef: refCanevas });
  const { fill: remplissage, done: fini, staticFinal: imageFinale } = intro;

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
      <div className={`intro__lumiere ${fini ? 'est-visible' : ''}`} aria-hidden="true" />
    </div>
  );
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
