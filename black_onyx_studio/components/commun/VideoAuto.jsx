'use client';

import { useEffect, useRef } from 'react';

// Vidéo en boucle qui ne se télécharge qu'à l'approche de l'écran (preload="none", pas d'autoPlay)
// et se met en pause dès qu'elle en sort : rien à charger à l'ouverture de la page, et pas de CPU pour rien.
export default function VideoAuto(props) {
  const ref = useRef(null);
  useEffect(() => {
    const v = ref.current;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) v.play().catch(() => {});
      else v.pause();
    }, { rootMargin: '300px 0px' });
    io.observe(v);
    return () => io.disconnect();
  }, []);
  return <video ref={ref} muted loop playsInline preload="none" {...props} />;
}
