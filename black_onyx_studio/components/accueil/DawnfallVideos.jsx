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
    src: '/dawnfall/entrance-combat.mp4',
  },
  {
    src: '/dawnfall/combat.webp',
    type: 'image',
  },
  {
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
      masque={CADRE}
      ratio={1237 / 712}
      ancre={[0.93, 0.9]}
      src={video.src}
      type={video.type ?? 'video'}
      pixelise={video.pixelise ?? true}
      alt={t.accueil.videos[indice]}
    >
      <NextArrow libelle={t.commun.videoSuivante} taille={48} fond="#141012" pointe="#f4efe6" onClick={suivante} />
    </HandDrawnFrame>
  );
}
