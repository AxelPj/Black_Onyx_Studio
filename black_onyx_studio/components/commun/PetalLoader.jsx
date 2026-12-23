'use client';

import { useEffect, useState } from 'react';
import './PetalLoader.css';
import { useI18n } from '@/lib/useI18n';

const logo = '/commun/loader/logo.webp';
const petales = '/commun/loader/petales.webp'; // le calque de pétales du hero du jeu

// Écran de chargement : logo qui respire, barre dorée, pétales qui entrent par le haut et le bas puis dérivent.
// visible = true → fondu d'entrée (0,45 s, même durée que FONDU dans ChargementPage) ; false → fondu de sortie
export default function PetalLoader({ visible, libelle = 'Black Onyx Studio' }) {
  const [monte, setMonte] = useState(visible); // reste monté pendant le fondu de sortie
  const [actif, setActif] = useState(false);   // is-on posé une image après le montage, sinon les transitions ne jouent pas

  // ajusté pendant le rendu, pas dans un effet : monté dès l'ouverture
  if (visible && !monte) {
    setMonte(true);
  }
  if (!visible && actif) {
    setActif(false);
  }
  useEffect(() => suivreFondu(visible, setActif, setMonte), [visible]);

  if (!monte) {
    return null;
  }
  return <Ecran actif={actif} visible={visible} libelle={libelle} />;
}

// Entrée : is-on une image après le montage. Sortie : démonté après le fondu.
function suivreFondu(visible, setActif, setMonte) {
  if (visible) {
    const image = requestAnimationFrame(() => requestAnimationFrame(() => setActif(true)));

    return () => cancelAnimationFrame(image);
  }
  const minuteur = setTimeout(() => setMonte(false), 500);

  return () => clearTimeout(minuteur);
}

function Ecran({ actif, visible, libelle }) {
  const { t } = useI18n();

  return (
    <div className={`bo-loader${actif ? ' is-on' : ''}`} role="status" aria-live="polite" aria-busy={visible}>
      <div className="bo-loader__petals is-top" aria-hidden="true"><img src={petales} alt="" /></div>
      <div className="bo-loader__petals is-bottom" aria-hidden="true"><img src={petales} alt="" /></div>
      <img className="bo-loader__logo" src={logo} alt={libelle} />
      <div className="bo-loader__bar" aria-hidden="true"><i /></div>
      <span className="bo-loader__sr">{t.commun.chargement}</span>
    </div>
  );
}
