'use client';

import { useState } from 'react';
import HandDrawnFrame from '../commun/HandDrawnFrame';
import NextArrow from '../commun/NextArrow';
import { useI18n } from '@/lib/useI18n';

// Forme du cadre des vidéos (DevlogBox.png) : blanc opaque = zone visible, bords déchirés
const CADRE = '/dawnfall/cadre-video.png';

// Médias qui défilent dans le cadre (la flèche passe au suivant, puis revient au premier).
// Ajoute ici d'autres extraits : { src } pour une vidéo (et son texte alternatif dans accueil.videos des dictionnaires),
// { src, type: 'image' } pour une image (GIF / WebP animé compris), pixelise: false pour une illustration lisse.
const VIDEOS = [
  {
    src: '/dawnfall/dawnfall-gameplay.mp4',
  },
  {
    // entrance_sword_1-recadre.mp4 : entrée en scène avant le combat (1,8 s, en boucle)
    src: '/dawnfall/entrance-combat.mp4',
  },
  {
    // 002_Alexander-young-COMBAT.gif, réduit à sa taille native (228 × 185) en WebP animé : pixels nets
    src: '/dawnfall/combat.webp',
    type: 'image',
  },
  {
    // Sprite-0004.gif (1440 × 810, pixels ×3), réduit à sa taille native (480 × 270) en WebP animé : pixels nets
    src: '/dawnfall/route.webp',
    type: 'image',
  },
  {
    src: '/dawnfall/dawnfall-menu-boucle.mp4',
  },
];

export default function DawnfallVideos({ className = '' }) {
  const [indice, setIndice] = useState(0);
  const { t } = useI18n();
  const video = VIDEOS[indice];
  const suivante = () => setIndice((n) => (n + 1) % VIDEOS.length);

  return (
    <HandDrawnFrame
      className={className}
      /* Forme peinte du cadre (DevlogBox.png, 1237 × 712) : la vidéo prend ses bords déchirés */
      masque={CADRE}
      ratio={1237 / 712}
      ancre={[0.93, 0.9]} /* flèche sur le coin bas droit */
      src={video.src}
      type={video.type ?? 'video'}
      pixelise={video.pixelise ?? true}
      alt={t.accueil.videos[indice]} /* textes alternatifs : dictionaries/*.json, dans l'ordre de VIDEOS */
    >
      {/* Bouton plein noir, flèche blanche, coins sombres autour */}
      <NextArrow libelle={t.commun.videoSuivante} taille={48} fond="#141012" pointe="#f4efe6" onClick={suivante} />
    </HandDrawnFrame>
  );
}
