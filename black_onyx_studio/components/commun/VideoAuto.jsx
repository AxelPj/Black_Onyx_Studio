'use client';

import { useEffect, useRef } from 'react';

// Vidéo en boucle qui ne se télécharge qu'à l'approche de l'écran (preload="none", pas d'autoPlay)
// et se met en pause dès qu'elle en sort : rien à charger à l'ouverture de la page, et pas de CPU pour rien.
export default function VideoAuto(props) {
  const refVideo = useRef(null);

  useEffect(() => {
    const video = refVideo.current;
    const observateur = new IntersectionObserver(([entree]) => {
      if (entree.isIntersecting) {
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    }, { rootMargin: '300px 0px' });

    observateur.observe(video);
    return () => observateur.disconnect();
  }, []);

  return <video ref={refVideo} muted loop playsInline preload="none" {...props} />;
}
