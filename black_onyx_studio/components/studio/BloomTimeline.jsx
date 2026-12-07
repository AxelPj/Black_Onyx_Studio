'use client';

import { useEffect, useRef, useState } from 'react';
import './BloomTimeline.css';

/**
 * Frise chronologique au scroll (Scroll Steps), style pixel art.
 * Au départ on ne voit que le pot et une petite pousse. La plante part du pot en haut à gauche : elle pousse vers le haut, se courbe vers la droite,
 * puis redescend toute la page en ondulant. À chaque événement, une fleur éclot sur une brindille
 * et la carte apparaît. En remontant, la plante rétrécit et les fleurs se referment.
 *
 * Props
 *   events   [{ date, title, text, image?, side?, author? }]  side : 'left' | 'right' pour choisir le côté de la fleur et du texte
 *            (sans side : alternance gauche / droite) — le 1er est l'étape du pot (affichée à côté du pot dès le départ),
 *            les suivants fleurissent le long de la tige
 *   spacing  espace entre deux événements (défaut '70vh')
 *   intro    hauteur de la zone du pot avant le 1er événement (défaut '45vh')
 *   pixel    taille d'un pixel à l'écran (défaut 5)
 */
const C = { out: '#1e1210', dark: '#3a2420', mid: '#5a3628', hi: '#7a4c34', vineD: '#8a5a2c', vine: '#c08a44', vineH: '#e0b86a',
  red: '#c0392f', redD: '#7a1a28', leafD: '#2f5a24', leaf: '#4f8a34', leafH: '#7dbb4a',
  potD: '#5a2e1c', pot: '#8a4a2a', potH: '#b06a3a', soil: '#2a1a12' };

export default function BloomTimeline({ events: all = [], spacing = '70vh', intro = '45vh', pixel = 5 }) {
  const wrap = useRef(null), ghost = useRef(null), grown = useRef(null), model = useRef(null), potCard = useRef(null);
  const [open, setOpen] = useState(0);
  const [potEvent, ...events] = all;          // le 1er événement est le pot (la graine du studio)
  const n = events.length;
  // côté de chaque fleur + texte : celui demandé (side), sinon alternance gauche / droite
  const sides = events.map((e, i) => e.side ?? (i % 2 ? 'right' : 'left'));
  const cleCotes = sides.join(); // dépendance stable de l'effet (le tableau change à chaque rendu)

  // construit la plante (liste de pixels avec leur « âge » s le long de la tige)
  useEffect(() => {
    const sides = cleCotes.split(',');
    const build = () => {
      const el = wrap.current, W = Math.ceil(el.clientWidth / pixel), H = Math.ceil(el.clientHeight / pixel);
      const items = [...el.querySelectorAll('.bo-tl__item')];
      const evY = items.map((it) => (it.offsetTop + it.offsetHeight / 2) / pixel);
      const gap = items[0] ? items[0].offsetHeight / pixel : 100;
      const cx = W / 2, potX = cx - 46, potY = evY[0] - gap * 0.62;    // pot en haut à gauche
      const R = (cx - potX) / 2;
      // haut de la tige : 34 px de plante au-dessus du pot, moins s'il manque de place pour que l'arc (R × 0,8)
      // reste dans le cadre (sinon il est coupé net sous le titre) ; au moins 8 px de tige
      const yTop = potY - Math.max(8, Math.min(34, potY - 4 - R * 0.8));
      // tracé : monte → arc vers la droite → descend en ondulant
      const path = [];
      for (let y = potY; y >= yTop; y -= 0.5) path.push([potX + Math.sin((potY - y) * 0.15) * 1.2, y]);
      for (let a = Math.PI; a >= 0; a -= 0.01) path.push([potX + R + R * Math.cos(a), yTop - R * 0.8 * Math.sin(a)]);
      const yDown = yTop;
      for (let y = yDown; y <= H - 2; y += 0.5) {
        const amp = Math.min(1, (y - yDown) / 25) * 4.5;
        path.push([cx + amp * Math.sin(Math.PI * (y - evY[0]) / gap) + 1.4 * Math.sin(y * 0.09), y]);
      }
      // longueur cumulée
      const S = [0]; for (let i = 1; i < path.length; i++) S.push(S[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]));
      let seed = 7; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
      const px = []; const P = (x, y, c, s) => px.push([Math.round(x), Math.round(y), c, s]);
      const iDown = path.findIndex((p, i) => i > 0 && p[1] >= yDown && path[i - 1][1] < p[1]);
      for (let i = 1; i < path.length; i++) {
        const [x, y] = path[i], s = S[i]; const tx = x - path[i - 1][0], ty = y - path[i - 1][1], l = Math.hypot(tx, ty) || 1;
        const nx = -ty / l, ny = tx / l;
        const w = Math.min(3, 0.6 + s / 30);                                      // plus fine près du pot
        const young = Math.max(0, 1 - s / 90);                                     // verte au début, puis écorce
        const lv = 4.2 * Math.sin(s * 0.16) * Math.min(1, s / 60), front = Math.cos(s * 0.16) > 0;
        if (!front && s > 20) P(x + nx * lv, y + ny * lv, C.vineD, s);
        for (let k = -w; k <= w; k += 0.5) {
          const col = Math.abs(k) >= w - 0.3 ? (young > .5 ? C.leafD : C.out) : k < -0.8 ? (young > .5 ? C.leafD : C.dark) : k < 0.8 ? (young > .5 ? C.leaf : C.mid) : (young > .5 ? C.leafH : C.hi);
          P(x + nx * k, y + ny * k, col, s);
        }
        if (front && s > 20) { P(x + nx * lv, y + ny * lv, C.vine, s); P(x + nx * (lv + 1), y + ny * (lv + 1), C.vineH, s); }
        if (i % 3 === 0 && rnd() < 0.05 && s > 60) { const sd = rnd() < .5 ? -1 : 1; P(x + nx * sd * 4, y + ny * sd * 4, C.redD, s); P(x + nx * sd * 5, y + ny * sd * 5 - 1, C.red, s); }
        if (i % 3 === 0 && rnd() < 0.035) {                                         // petites feuilles pixel art
          const sd = rnd() < .5 ? -1 : 1;
          for (let k = 2; k < 7; k++) for (let m = -1; m <= 1; m++) if (Math.abs(m) < (k < 5 ? 2 : 1))
            P(x + nx * sd * k + tx / l * (m - k * 0.4), y + ny * sd * k + ty / l * (m - k * 0.4), m < 0 ? C.leafD : k % 2 ? C.leaf : C.leafH, s);
        }
      }
      // brindilles des fleurs
      const evS = evY.map((ey, i) => {
        let j = iDown; while (j < path.length - 1 && path[j][1] < ey) j++;
        const [x, y] = path[j], sd = sides[i] === 'right' ? 1 : -1;
        for (let k = 3; k < 12; k++) { P(x + sd * k, y - k * 0.55, C.mid, S[j] + k); P(x + sd * k, y - k * 0.55 + 1, C.dark, S[j] + k); }
        return { s: S[j] + 12, x: x + sd * 13, y: y - 7 };
      });
      px.sort((a, b) => a[3] - b[3]);
      // pot (toujours visible)
      const pot = [];
      for (let y = 0; y < 12; y++) { const half = y < 3 ? 11 : 10 - Math.floor((y - 3) * 0.45);
        for (let x = -half; x <= half; x++) pot.push([Math.round(potX + x), Math.round(potY + 1 + y),
          y < 3 ? (y === 0 ? C.potH : y === 2 ? C.potD : C.pot) : x < -half + 2 ? C.potD : x > half - 3 ? C.potH : C.pot]); }
      for (let x = -9; x <= 9; x++) pot.push([Math.round(potX + x), Math.round(potY), C.soil]);
      model.current = { W, H, px, pot, evS, total: S[S.length - 1], sDown: S[iDown], yDown, potY };
      [ghost.current, grown.current].forEach((cv) => { cv.width = W; cv.height = H; });
      const g = ghost.current.getContext('2d'); g.clearRect(0, 0, W, H);
            pot.forEach(([x, y, c]) => { g.fillStyle = c; g.fillRect(x, y, 1, 1); });
      evS.forEach((e, i) => { const f = wrap.current.querySelectorAll('.bo-tl__flower')[i];
        if (f) { f.style.left = `${e.x * pixel}px`; f.style.top = `${e.y * pixel}px`; } });
      if (potCard.current) { potCard.current.style.top = `${(potY + 6) * pixel}px`; potCard.current.style.right = `calc(100% - ${(potX - 22) * pixel}px)`;
        // pas plus large que la place à gauche du pot (24 px de marge), sinon le texte sort de l'écran
        potCard.current.style.maxWidth = `${(potX - 22) * pixel - 24}px`; }
      onScroll(true);
    };
    let last = -1, raf = 0;
    const onScroll = (force) => {
      const m = model.current; if (!m) return;
      const r = wrap.current.getBoundingClientRect(), vh = window.innerHeight;
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const ty = (vh * 0.6 - r.top) / pixel;                                        // la pointe suit les 60 % de l'écran
      let s;
      if (reduce) s = m.total;
      else {
        // 1) montée + courbe : étalées sur ~80 px de plante (≈ 400 px de scroll), en douceur
        const ty0 = m.potY - 40, ty1 = m.potY + 40;
        const t = Math.min(1, Math.max(0, (ty - ty0) / (ty1 - ty0)));
        s = m.sDown * (t * t * (3 - 2 * t));
        // 2) descente : la pointe rattrape progressivement la ligne des 60 % de l'écran
        if (ty > ty1) {
          const tip = Math.min(ty, m.yDown + (ty - ty1) * 1.9);
          const k = m.px; for (let i = k.length - 1; i >= 0; i--) if (k[i][1] <= tip && k[i][3] > m.sDown) { s = Math.max(s, k[i][3]); break; }
        }
      }
      s = Math.max(s, 10);                                                    // au départ : juste une petite pousse
      if (!force && Math.abs(s - last) < 0.5) return; last = s;
      const c = grown.current.getContext('2d'); c.clearRect(0, 0, m.W, m.H);
      for (const [x, y, col, ps] of m.px) { if (ps > s) break; c.fillStyle = col; c.fillRect(x, y, 1, 1); }
      setOpen(m.evS.filter((e) => e.s <= s).length);
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; onScroll(false); }); };
    build();
    const ro = new ResizeObserver(build); ro.observe(wrap.current);
    window.addEventListener('scroll', on, { passive: true });
    return () => { ro.disconnect(); window.removeEventListener('scroll', on); cancelAnimationFrame(raf); };
  }, [n, pixel, cleCotes]);

  return (
    <div ref={wrap} className="bo-tl" style={{ '--bo-tl-gap': spacing, '--bo-tl-px': `${pixel}px` }}>
      <canvas ref={ghost} className="bo-tl__ghost" aria-hidden="true" />
      <canvas ref={grown} className="bo-tl__grown" aria-hidden="true" />
      <div style={{ height: intro }} />
      {potEvent && (
        <article ref={potCard} className="bo-tl__card bo-tl__card--pot">
          <div className="bo-tl__date">{potEvent.date}</div>
          <h3>{potEvent.title}</h3>
          {potEvent.image && <img src={potEvent.image} alt="" />}
          <p>{potEvent.text}</p>
          {potEvent.author && <div className="bo-tl__author">— {potEvent.author}</div>}
        </article>
      )}
      {events.map((ev, i) => (
        <div key={i} className={`bo-tl__item is-${sides[i]} ${i < open ? 'is-open' : ''}`}>
          <article className="bo-tl__card">
            <div className="bo-tl__date">{ev.date}</div>
            <h3>{ev.title}</h3>
            {ev.image && <img src={ev.image} alt="" />}
            {ev.text && <p>{ev.text}</p>}
          </article>
        </div>
      ))}
      {events.map((_, i) => <PixelFlower key={i} open={i < open} />)}
    </div>
  );
}

/* Fleur pixel art en 3 étapes : bouton → mi-ouverte → ouverte */
const G = 15;
function frame(d, r, core) {
  const cells = [];
  for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
    const X = x - 7, Y = y - 7; let best = 99;
    if (d === 0) best = Math.hypot(X / 0.8, (Y + 0.5) / 1.1);
    else for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + (k * 2 * Math.PI) / 5; best = Math.min(best, Math.hypot(X - d * Math.cos(a), Y - d * Math.sin(a))); }
    let col = null;
    if (Math.hypot(X, Y) <= core) col = d ? '#e0b86a' : null;
    else if (best <= r - 1.1) col = (X + Y < -3) ? '#e8604a' : '#c0392f';
    else if (best <= r) col = '#7a1a28';
    if (!col && d === 0 && best <= r) col = '#c0392f';
    if (col) cells.push([x, y, col]);
  }
  return cells;
}
const FRAMES = [frame(0, 2.2, 0), frame(2.2, 2.4, 1.2), frame(3.6, 2.9, 1.7)];
function PixelFlower({ open }) {
  return (
    <svg className={`bo-tl__flower ${open ? 'is-open' : ''}`} viewBox={`0 0 ${G} ${G}`} shapeRendering="crispEdges" aria-hidden="true">
      {FRAMES.map((f, i) => (
        <g key={i} className={`f${i}`}>{f.map(([x, y, c]) => <rect key={x + '-' + y} x={x} y={y} width="1.02" height="1.02" fill={c} />)}</g>
      ))}
    </svg>
  );
}
