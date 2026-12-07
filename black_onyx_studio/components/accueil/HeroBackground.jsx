'use client';

import { useEffect, useRef, useState } from 'react';
import './HeroBackground.css';

const DUREE_POUSSE = 2400; // ms : temps de pousse des ronces
const FRONT = 10;          // largeur (en étapes de la carte, sur 255) du front de pousse, qui apparaît en fondu

const chargerImage = (src) => new Promise((ok, ko) => {
  const img = new Image();
  img.onload = () => ok(img);
  img.onerror = ko;
  img.src = src;
});

function lirePixels(img) {
  const c = document.createElement('canvas');
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0);
  return ctx.getImageData(0, 0, c.width, c.height);
}

/**
 * Prépare la pousse : range les pixels visibles des ronces par étape d'apparition (0–255, lue dans la carte).
 * debut[v] = premier pixel de l'étape v dans `ordre`.
 */
function preparer(src, carte) {
  const n = src.width * src.height;
  const a = src.data;
  const d = carte.data;
  const debut = new Uint32Array(257);
  for (let i = 0; i < n; i++) if (a[i * 4 + 3]) debut[d[i * 4] + 1]++;
  for (let v = 1; v < 257; v++) debut[v] += debut[v - 1];
  const ordre = new Uint32Array(debut[256]);
  const pos = debut.slice(0, 256);
  for (let i = 0; i < n; i++) if (a[i * 4 + 3]) ordre[pos[d[i * 4]]++] = i;
  return { src, debut, ordre };
}

/**
 * Fond du hero Black Onyx : dégradé solaire et ronces.
 *
 * Props
 *   play        false → orangé uni (#d3a068, la couleur de fin du remplissage)
 *               true  → le dégradé apparaît en fondu et les ronces poussent, chacune depuis sa racine
 *   done        true  → fond affiché directement, sans animation (ex. animations réduites)
 *   ronces      src de l'image des ronces (fond transparent)
 *   croissance  src de la carte de pousse (niveaux de gris, même taille : sombre = pousse tôt, clair = tard).
 *               Sans elle, les ronces apparaissent en fondu simple.
 *
 * À placer en premier enfant d'un conteneur en position: relative (le hero).
 */
export default function HeroBackground({ play = false, done = false, ronces, croissance }) {
  const canvasRef = useRef(null);
  const [donnees, setDonnees] = useState(null);
  const pousse = Boolean(ronces && croissance) && !done;

  // Chargement de l'image et de la carte, puis tri des pixels par étape
  useEffect(() => {
    if (!pousse) return undefined;
    let annule = false;
    Promise.all([chargerImage(ronces), chargerImage(croissance)])
      .then(([r, c]) => { if (!annule) setDonnees(preparer(lirePixels(r), lirePixels(c))); })
      .catch(() => {});
    return () => { annule = true; };
  }, [pousse, ronces, croissance]);

  // Pousse : à chaque image, on révèle les pixels des étapes atteintes ; ceux du front apparaissent en fondu
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!play || !donnees || !canvas) return undefined;
    const { src, debut, ordre } = donnees;
    const { width: w, height: h } = src;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    const sortie = ctx.createImageData(w, h);
    const s = src.data;
    const o = sortie.data;
    let plein = 0; // étapes déjà entièrement révélées
    let raf = 0;
    let t0 = null;

    const image = (now) => {
      if (t0 === null) t0 = now;
      const p = Math.min(1, (now - t0) / DUREE_POUSSE);
      const t = (1 - Math.pow(1 - p, 2)) * (255 + FRONT); // démarre vite, ralentit à la fin
      const fin = Math.min(255, Math.floor(t));
      for (let v = plein; v <= fin; v++) {
        const f = Math.min(1, (t - v) / FRONT);
        for (let k = debut[v]; k < debut[v + 1]; k++) {
          const i = ordre[k] * 4;
          o[i] = s[i]; o[i + 1] = s[i + 1]; o[i + 2] = s[i + 2];
          o[i + 3] = s[i + 3] * f;
        }
      }
      plein = Math.max(plein, Math.min(256, Math.floor(t - FRONT) + 1));
      ctx.putImageData(sortie, 0, 0);
      if (p < 1) raf = requestAnimationFrame(image);
    };
    raf = requestAnimationFrame(image);
    return () => cancelAnimationFrame(raf);
  }, [play, donnees]);

  const cls = `bo-hbg${play ? ' is-playing' : ''}${done ? ' is-done' : ''}${pousse ? ' pousse' : ''}`;
  return (
    <div className={cls} aria-hidden="true">
      <div className="bo-hbg__real" />
      {ronces && (
        <div className="bo-hbg__ronces">
          {pousse ? <canvas ref={canvasRef} /> : <img src={ronces} alt="" />}
        </div>
      )}
    </div>
  );
}
