'use client';

import { useEffect, useRef, useState } from 'react';
import './HeroBackground.css';

const DUREE_POUSSE = 2400; // ms : temps de pousse des ronces
const FRONT = 10;          // largeur (en étapes de la carte, sur 255) du front de pousse, qui apparaît en fondu

// ronces / croissance : les ronces de la moitié droite et leur carte de pousse (chacune depuis sa racine).
// dessin / dessinCroissance : le dessin de la moitié gauche, qui se dessine du bas vers le haut en même temps.
// joue : la pousse démarre ; fini : image finale, sans animation. À mettre en premier enfant du hero (position: relative).
export default function HeroBackground({ joue = false, fini = false, ronces, croissance, dessin, dessinCroissance }) {
  const classes = `bo-hbg${joue ? ' is-playing' : ''}${fini ? ' is-done' : ''}`;

  return (
    <div className={classes} aria-hidden="true">
      <div className="bo-hbg__real" />
      {ronces && <Pousse className="bo-hbg__ronces" src={ronces} carte={croissance} joue={joue} fini={fini} />}
      {dessin && <Pousse className="bo-hbg__dessin" src={dessin} carte={dessinCroissance} joue={joue} fini={fini} />}
    </div>
  );
}

// Une image qui pousse (ronces, dessin) : chaque pixel apparaît à son étape, lue dans la carte de pousse
// (niveaux de gris, même taille que l'image : sombre = tôt, clair = tard). Sans carte : fondu simple (CSS).
function Pousse({ className, src, carte, joue, fini }) {
  const refCanevas = useRef(null);
  const [donnees, setDonnees] = useState(null);
  const pousse = Boolean(src && carte) && !fini;

  // Chargement de l'image et de la carte, puis tri des pixels par étape
  useEffect(() => (pousse ? chargerDonnees(src, carte, setDonnees) : undefined), [pousse, src, carte]);
  useEffect(() => {
    const canevas = refCanevas.current;

    return joue && donnees && canevas ? animerPousse(canevas, donnees) : undefined;
  }, [joue, donnees]);

  return (
    <div className={`bo-hbg__pousse ${className}${pousse ? ' pousse' : ''}`}>
      {pousse ? <canvas ref={refCanevas} /> : <img src={src} alt="" />}
    </div>
  );
}

function chargerDonnees(src, carte, setDonnees) {
  let annule = false;

  Promise.all([chargerImage(src), chargerImage(carte)])
    .then(([image, imageCarte]) => {
      if (!annule) {
        setDonnees(preparer(lirePixels(image), lirePixels(imageCarte)));
      }
    })
    .catch(() => {});
  return () => {
    annule = true;
  };
}

// Pousse : à chaque image, on révèle les pixels des étapes atteintes ; ceux du front apparaissent en fondu
function animerPousse(canevas, donnees) {
  const { width: largeur, height: hauteur } = donnees.src;
  const contexte = canevas.getContext('2d');
  const sortie = contexte.createImageData(largeur, hauteur);
  const etat = { plein: 0, depart: null, image: 0 }; // plein : étapes déjà entièrement révélées
  const dessiner = (maintenant) => {
    const depart = etat.depart ?? maintenant;
    const progression = Math.min(1, (maintenant - depart) / DUREE_POUSSE);
    const t = (1 - Math.pow(1 - progression, 2)) * (255 + FRONT); // démarre vite, ralentit à la fin

    etat.depart = depart;
    revelerEtapes(donnees, sortie.data, etat.plein, t);
    etat.plein = Math.max(etat.plein, Math.min(256, Math.floor(t - FRONT) + 1));
    contexte.putImageData(sortie, 0, 0);
    if (progression < 1) {
      etat.image = requestAnimationFrame(dessiner);
    }
  };

  canevas.width = largeur;
  canevas.height = hauteur;
  etat.image = requestAnimationFrame(dessiner);
  return () => cancelAnimationFrame(etat.image);
}

// Copie les pixels des étapes plein → t dans la sortie, avec l'opacité du front
function revelerEtapes({ src, debut, ordre }, sortie, plein, t) {
  const pixels = src.data;
  const fin = Math.min(255, Math.floor(t));

  for (let v = plein; v <= fin; v++) {
    const opacite = Math.min(1, (t - v) / FRONT);

    for (let k = debut[v]; k < debut[v + 1]; k++) {
      const i = ordre[k] * 4;

      sortie[i] = pixels[i];
      sortie[i + 1] = pixels[i + 1];
      sortie[i + 2] = pixels[i + 2];
      sortie[i + 3] = pixels[i + 3] * opacite;
    }
  }
}

function chargerImage(src) {
  return new Promise((reussi, echoue) => {
    const image = new Image();

    image.onload = () => reussi(image);
    image.onerror = echoue;
    image.src = src;
  });
}

function lirePixels(image) {
  const canevas = document.createElement('canvas');
  const contexte = canevas.getContext('2d', { willReadFrequently: true });

  canevas.width = image.naturalWidth;
  canevas.height = image.naturalHeight;
  contexte.drawImage(image, 0, 0);
  return contexte.getImageData(0, 0, canevas.width, canevas.height);
}

// Range les pixels visibles des ronces selon l'étape où ils apparaissent (0–255, lue dans la carte de pousse).
// debut[v] = le premier pixel de l'étape v dans ordre.
function preparer(src, carte) {
  const n = src.width * src.height;
  const alpha = src.data;
  const etapes = carte.data;
  const debut = new Uint32Array(257);

  for (let i = 0; i < n; i++) {
    if (alpha[i * 4 + 3]) {
      debut[etapes[i * 4] + 1]++;
    }
  }
  for (let v = 1; v < 257; v++) {
    debut[v] += debut[v - 1];
  }
  return { src, debut, ordre: ordonner(n, alpha, etapes, debut) };
}

function ordonner(n, alpha, etapes, debut) {
  const ordre = new Uint32Array(debut[256]);
  const position = debut.slice(0, 256);

  for (let i = 0; i < n; i++) {
    if (alpha[i * 4 + 3]) {
      ordre[position[etapes[i * 4]]++] = i;
    }
  }
  return ordre;
}
