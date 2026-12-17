'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { FILL_KEYS, GIF_END_MS, computeSurface } from './fillTimeline';
import { createGifPlayer, parseGif } from './gifPlayer';

const EMPTY = { clipPath: 'inset(100% 0 0 0)', poured: false }; // rien d'affiché : le remplissage part du bas
const FULL = { clipPath: 'none', poured: true };

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

// Le GIF et le remplissage orangé tournent sur la MÊME boucle requestAnimationFrame : ils ne peuvent pas se décaler,
// même si le navigateur rame ou si l'onglet passe en arrière-plan (un <img> GIF a sa propre horloge et dérive).
export function useIntroTimeline(gifUrl, { rootRef, gifBoxRef, canvasRef, onStart = null }) {
  const [fill, setFill] = useState(EMPTY);
  const [done, setDone] = useState(false);
  const [reduced] = useState(prefersReducedMotion);
  const [failed, setFailed] = useState(false);
  const playerRef = useRef(null);
  const rafRef = useRef(0);
  const onStartRef = useRef(onStart); // appelé au début de chaque lecture (ex. son du logo)
  useEffect(() => { onStartRef.current = onStart; }, [onStart]);

  const play = useCallback(() => {
    const player = playerRef.current;
    if (!player) return;
    cancelAnimationFrame(rafRef.current);
    player.reset();
    setFill(EMPTY);
    setDone(false);
    onStartRef.current?.();

    let t0 = null;
    let key = -1;

    const tick = (now) => {
      if (t0 === null) t0 = now;
      const elapsed = now - t0;
      player.drawUntil(elapsed);

      if (elapsed >= GIF_END_MS) {
        setFill(FULL);
        setDone(true);
        return;
      }

      let k = key;
      while (k + 1 < FILL_KEYS.length && FILL_KEYS[k + 1][0] <= elapsed) k++;
      if (k !== key) {
        key = k;
        const [, level, slope, amp] = FILL_KEYS[k];
        const root = rootRef.current;
        const box = gifBoxRef.current;
        if (level >= 1) {
          setFill(FULL);
        } else if (root && box) {
          setFill(computeSurface({
            index: k, level, slope, amp,
            pageWidth: root.offsetWidth,
            pageHeight: root.offsetHeight,
            gifWidth: box.offsetWidth,
          }));
        }
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  }, [rootRef, gifBoxRef]);

  // Chargement + décodage, puis lecture
  useEffect(() => {
    if (reduced) return undefined; // état final affiché directement (voir le return)
    let cancelled = false;
    fetch(gifUrl)
      .then((r) => {
        if (!r.ok) throw new Error(`GIF introuvable (${r.status})`);
        return r.arrayBuffer();
      })
      .then((buffer) => {
        if (cancelled || !canvasRef.current) return;
        playerRef.current = createGifPlayer(parseGif(buffer), canvasRef.current);
        play();
      })
      .catch(() => {
        // Réseau ou décodage en échec : on affiche directement l'état final
        if (!cancelled) { setFailed(true); setFill(FULL); setDone(true); }
      });
    return () => {
      cancelled = true;
      cancelAnimationFrame(rafRef.current);
    };
  }, [gifUrl, reduced, canvasRef, play]);

  // staticFinal : image finale fixe (animations réduites ou GIF indisponible)
  return { fill: reduced ? FULL : fill, done: reduced || done, staticFinal: reduced || failed, replay: play };
}
