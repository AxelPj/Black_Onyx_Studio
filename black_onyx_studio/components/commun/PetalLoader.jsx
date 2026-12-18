'use client';
import { useEffect, useState } from 'react';
import './PetalLoader.css';
import { useI18n } from '@/lib/useI18n';

const logo = '/commun/loader/logo.webp';
const petales = '/commun/loader/petales.webp'; // le calque de pétales du hero du jeu

// Écran de chargement : logo qui respire, barre dorée, pétales qui entrent par le haut et le bas puis dérivent.
// show = true → fondu d'entrée (0,45 s, même durée que FADE dans ChargementPage) ; false → fondu de sortie
export default function PetalLoader({ show, label = 'Black Onyx Studio' }) {
  const { t } = useI18n();
  const [mounted, setMounted] = useState(show); // reste monté pendant le fondu de sortie
  const [on, setOn] = useState(false);          // is-on posé une image après le montage, sinon les transitions ne jouent pas

  if (show && !mounted) setMounted(true); // monté dès l'ouverture (ajusté pendant le rendu, pas dans un effet)
  if (!show && on) setOn(false);
  useEffect(() => {
    if (show) {
      const r = requestAnimationFrame(() => requestAnimationFrame(() => setOn(true)));
      return () => cancelAnimationFrame(r);
    }
    const tm = setTimeout(() => setMounted(false), 500); // démonté après le fondu de sortie
    return () => clearTimeout(tm);
  }, [show]);

  if (!mounted) return null;
  return (
    <div className={`bo-loader${on ? ' is-on' : ''}`} role="status" aria-live="polite" aria-busy={show}>
      <div className="bo-loader__petals is-top" aria-hidden="true"><img src={petales} alt="" /></div>
      <div className="bo-loader__petals is-bottom" aria-hidden="true"><img src={petales} alt="" /></div>
      <img className="bo-loader__logo" src={logo} alt={label} />
      <div className="bo-loader__bar" aria-hidden="true"><i /></div>
      <span className="bo-loader__sr">{t.commun.chargement}</span>
    </div>
  );
}
