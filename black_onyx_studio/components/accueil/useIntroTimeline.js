'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { FILL_KEYS, GIF_END_MS, computeSurface } from './fillTimeline';
import { createGifPlayer, parseGif } from './gifPlayer';

const EMPTY = { clipPath: 'inset(100% 0 0 0)', poured: false }; // rien d'affiché : le remplissage part du bas
const FULL = { clipPath: 'none', poured: true };

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Télécharge le GIF, le décode, puis le joue image par image dans le <canvas>.
 * Les images du GIF et le remplissage de la page avancent sur la MÊME horloge
 * (une seule boucle requestAnimationFrame) : ils ne peuvent pas se décaler,
 * même si le navigateur est lent ou si l'onglet passe en arrière-plan.
 *
 * prelude (optionnel) : { url, canvasRef, fillKeys, pret, vitesse } — GIF joué AVANT le titre, dans son propre
 * canvas, sur la même horloge. S'il a ses fillKeys, c'est lui qui pilote le remplissage (ex. la page
 * se remplit pendant que la potion se vide) ; sinon le remplissage suit le titre (FILL_KEYS).
 * Le titre démarre en même temps que le prélude ; le prélude reste sur sa dernière image (vide pour le gobelin : la lumière s'éteint).
 * La fin (boutons) arrive quand les deux sont finis.
 * pret = false : on attend (ex. le canvas n'est pas encore monté dans le header).
 * vitesse : 1 = vitesse du GIF, 1.25 = 25 % plus rapide (le remplissage suit).
 */
export function useIntroTimeline(gifUrl, { rootRef, gifBoxRef, canvasRef, prelude = null, onStart = null }) {
  const [fill, setFill] = useState(EMPTY);
  const [done, setDone] = useState(false);
  const [reduced] = useState(prefersReducedMotion);
  const [failed, setFailed] = useState(false);
  const playerRef = useRef(null);
  const preludeRef = useRef(null); // { player, duree }
  const rafRef = useRef(0);
  const onStartRef = useRef(onStart); // appelé au début de chaque lecture (ex. son du logo)
  useEffect(() => { onStartRef.current = onStart; }, [onStart]);
  const preludeUrl = prelude?.url;
  const preludeCanvasRef = prelude?.canvasRef;
  const preludeFillKeys = prelude?.fillKeys ?? null;
  const preludeAttend = prelude?.pret === false;
  const preludeVitesse = prelude?.vitesse ?? 1;

  const play = useCallback(() => {
    const player = playerRef.current;
    if (!player) return;
    cancelAnimationFrame(rafRef.current);
    player.reset();
    preludeRef.current?.player.reset();
    setFill(EMPTY);
    setDone(false);
    onStartRef.current?.();

    let t0 = null;
    let key = -1;

    const tick = (now) => {
      if (t0 === null) t0 = now;
      const total = now - t0;
      const pre = preludeRef.current;
      const tPrelude = total * preludeVitesse; // temps du GIF du prélude
      if (pre) pre.player.drawUntil(tPrelude);
      const elapsed = total; // le titre démarre en même temps que le prélude
      player.drawUntil(elapsed);

      if (elapsed >= Math.max(GIF_END_MS, pre ? pre.duree / preludeVitesse : 0)) {
        setFill(FULL);
        setDone(true);
        return;
      }

      // Remplissage : piloté par le prélude (temps total) ou par le titre (temps du titre)
      const keys = pre?.fillKeys ?? FILL_KEYS;
      const tFill = pre?.fillKeys ? tPrelude : elapsed;
      let k = key;
      while (k + 1 < keys.length && keys[k + 1][0] <= tFill) k++;
      if (k !== key) {
        key = k;
        const [, level, slope, amp] = keys[k];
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
  }, [rootRef, gifBoxRef, preludeVitesse]);

  // Chargement + décodage, puis lecture
  useEffect(() => {
    if (reduced) {
      setFill(FULL);
      setDone(true);
      return undefined;
    }
    if (preludeAttend) return undefined; // on attend que le prélude soit prêt
    let cancelled = false;
    const charger = (url) => fetch(url).then((r) => {
      if (!r.ok) throw new Error(`GIF introuvable (${r.status})`);
      return r.arrayBuffer();
    });
    // Le prélude est facultatif : s'il ne charge pas, le titre démarre directement.
    const preludeCharge = preludeUrl ? charger(preludeUrl).catch(() => null) : Promise.resolve(null);
    Promise.all([charger(gifUrl), preludeCharge])
      .then(([buffer, bufferPrelude]) => {
        if (cancelled || !canvasRef.current) return;
        playerRef.current = createGifPlayer(parseGif(buffer), canvasRef.current);
        const canvasPrelude = preludeCanvasRef?.current;
        if (bufferPrelude && canvasPrelude) {
          const gif = parseGif(bufferPrelude);
          preludeRef.current = {
            player: createGifPlayer(gif, canvasPrelude),
            duree: gif.frames.reduce((somme, f) => somme + f.delay, 0),
            fillKeys: preludeFillKeys,
          };
        }
        play();
      })
      .catch(() => {
        // Réseau ou décodage en échec : on affiche directement l'état final.
        if (!cancelled) { setFailed(true); setFill(FULL); setDone(true); }
      });
    return () => {
      cancelled = true;
      cancelAnimationFrame(rafRef.current);
    };
  }, [gifUrl, reduced, canvasRef, play, preludeUrl, preludeCanvasRef, preludeFillKeys, preludeAttend]);

  // staticFinal : afficher l'image finale fixe (animations réduites ou GIF indisponible)
  return { fill, done, staticFinal: reduced || failed, replay: play };
}
