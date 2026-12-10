'use client';

import { useEffect, useRef, useState } from 'react';
import './BloomTimeline.css';

/**
 * Frise chronologique au défilement, en pixel art.
 * Au départ : le pot et une petite pousse. La plante monte du pot, se courbe vers la droite,
 * puis descend la page en ondulant ; à chaque étape une fleur éclot sur une brindille et sa carte apparaît.
 * En remontant, la plante rétrécit et les fleurs se referment.
 *
 * Props
 *   events   [{ date, title, text?, image?, side?, author? }] : la 1re est l'étape du pot (affichée dès le départ),
 *            les suivantes fleurissent le long de la tige. side : 'left' | 'right' (sinon alternance)
 *   spacing  espace entre deux étapes ('70vh')
 *   intro    espace avant la 1re étape, où se trouve le pot ('45vh')
 *   pixel    taille d'un pixel à l'écran (5 ; 3 au plus sous 600 px de large)
 */
const C = {
  out: '#1e1210', dark: '#3a2420', mid: '#5a3628', hi: '#7a4c34',
  vineD: '#8a5a2c', vine: '#c08a44', vineH: '#e0b86a', red: '#c0392f', redD: '#7a1a28',
  leafD: '#2f5a24', leaf: '#4f8a34', leafH: '#7dbb4a',
  potD: '#5a2e1c', pot: '#8a4a2a', potH: '#b06a3a', soil: '#2a1a12',
};

// Couleur d'un pixel de la tige à la distance k de son axe (w = demi-largeur) : verte quand elle est jeune, puis écorce.
function couleurTige(k, w, jeune) {
  if (Math.abs(k) >= w - 0.3) return jeune ? C.leafD : C.out;
  if (k < -0.8) return jeune ? C.leafD : C.dark;
  if (k < 0.8) return jeune ? C.leaf : C.mid;
  return jeune ? C.leafH : C.hi;
}

// Pot : 12 lignes, bord de 3 lignes en haut puis flancs qui se resserrent ; terre au-dessus.
function dessinerPot(potX, potY) {
  const pot = [];
  for (let y = 0; y < 12; y++) {
    const half = y < 3 ? 11 : 10 - Math.floor((y - 3) * 0.45);
    for (let x = -half; x <= half; x++) {
      const bord = y === 0 ? C.potH : y === 2 ? C.potD : C.pot;
      const flanc = x < -half + 2 ? C.potD : x > half - 3 ? C.potH : C.pot;
      pot.push([Math.round(potX + x), Math.round(potY + 1 + y), y < 3 ? bord : flanc]);
    }
  }
  for (let x = -9; x <= 9; x++) pot.push([Math.round(potX + x), Math.round(potY), C.soil]);
  return pot;
}

export default function BloomTimeline({ events: all = [], spacing = '70vh', intro = '45vh', pixel: pixelMax = 5 }) {
  const wrap = useRef(null);
  const canvas = useRef(null);
  const potCard = useRef(null);
  const [open, setOpen] = useState(0);
  const [potEvent, ...events] = all;
  const sides = events.map((e, i) => e.side ?? (i % 2 ? 'right' : 'left'));
  const cleCotes = sides.join(); // dépendance stable de l'effet (le tableau change à chaque rendu)

  useEffect(() => {
    const cotes = cleCotes.split(',');
    let model = null;
    let last = -1;
    let raf = 0;

    // Construit la plante : liste de pixels [x, y, couleur, s], s = distance le long de la tige (son « âge »).
    const build = () => {
      const el = wrap.current;
      // Écran étroit : tige à gauche, toutes les cartes à droite ; pixels plus fins sur mobile
      const etroit = el.clientWidth < 1100;
      const pixel = el.clientWidth < 600 ? Math.min(pixelMax, 3) : pixelMax;
      el.classList.toggle('is-etroit', etroit);
      el.style.setProperty('--bo-tl-px', `${pixel}px`);
      const W = Math.ceil(el.clientWidth / pixel);
      const H = Math.ceil(el.clientHeight / pixel);
      const items = [...el.querySelectorAll('.bo-tl__item')];
      const evY = items.map((it) => (it.offsetTop + it.offsetHeight / 2) / pixel);
      const gap = items[0] ? items[0].offsetHeight / pixel : 100;
      const cx = etroit ? 26 : W / 2;
      const potX = etroit ? 12 : cx - 46;
      el.style.setProperty('--bo-tl-x', `${(cx + 8) * pixel}px`); // début des cartes en mode étroit
      const potY = evY[0] - gap * 0.62;
      const R = (cx - potX) / 2;
      // tige de 34 px au-dessus du pot, moins s'il manque de place pour l'arc (R × 0,8) ; au moins 8
      const yTop = potY - Math.max(8, Math.min(34, potY - 4 - R * 0.8));

      // Tracé : monte → arc vers la droite → descend en ondulant
      const path = [];
      for (let y = potY; y >= yTop; y -= 0.5) path.push([potX + Math.sin((potY - y) * 0.15) * 1.2, y]);
      for (let a = Math.PI; a >= 0; a -= 0.01) path.push([potX + R + R * Math.cos(a), yTop - R * 0.8 * Math.sin(a)]);
      for (let y = yTop; y <= H - 2; y += 0.5) {
        const amp = Math.min(1, (y - yTop) / 25) * 4.5;
        path.push([cx + amp * Math.sin((Math.PI * (y - evY[0])) / gap) + 1.4 * Math.sin(y * 0.09), y]);
      }
      const S = [0];
      for (let i = 1; i < path.length; i++) {
        S.push(S[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]));
      }
      const iDown = path.findIndex((p, i) => i > 0 && p[1] >= yTop && path[i - 1][1] < p[1]);

      let seed = 7;
      const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
      const px = [];
      const P = (x, y, c, s) => px.push([Math.round(x), Math.round(y), c, s]);

      for (let i = 1; i < path.length; i++) {
        const [x, y] = path[i];
        const s = S[i];
        const tx = x - path[i - 1][0];
        const ty = y - path[i - 1][1];
        const l = Math.hypot(tx, ty) || 1;
        const [nx, ny] = [-ty / l, tx / l];
        const w = Math.min(3, 0.6 + s / 30); // plus fine près du pot
        const jeune = 1 - s / 90 > 0.5;
        // liane qui s'enroule : derrière la tige (sombre) ou devant (claire)
        const lv = 4.2 * Math.sin(s * 0.16) * Math.min(1, s / 60);
        const devant = Math.cos(s * 0.16) > 0;

        if (!devant && s > 20) P(x + nx * lv, y + ny * lv, C.vineD, s);
        for (let k = -w; k <= w; k += 0.5) P(x + nx * k, y + ny * k, couleurTige(k, w, jeune), s);
        if (devant && s > 20) {
          P(x + nx * lv, y + ny * lv, C.vine, s);
          P(x + nx * (lv + 1), y + ny * (lv + 1), C.vineH, s);
        }
        // baies rouges
        if (i % 3 === 0 && rnd() < 0.05 && s > 60) {
          const sd = rnd() < 0.5 ? -1 : 1;
          P(x + nx * sd * 4, y + ny * sd * 4, C.redD, s);
          P(x + nx * sd * 5, y + ny * sd * 5 - 1, C.red, s);
        }
        // petites feuilles
        if (i % 3 === 0 && rnd() < 0.035) {
          const sd = rnd() < 0.5 ? -1 : 1;
          for (let k = 2; k < 7; k++) {
            for (let m = -1; m <= 1; m++) {
              if (Math.abs(m) >= (k < 5 ? 2 : 1)) continue;
              const along = m - k * 0.4;
              P(x + nx * sd * k + (tx / l) * along, y + ny * sd * k + (ty / l) * along,
                m < 0 ? C.leafD : k % 2 ? C.leaf : C.leafH, s);
            }
          }
        }
      }

      // Brindille de chaque fleur ; la fleur s'ouvre quand la plante atteint son bout (s)
      const fleurs = evY.map((ey, i) => {
        let j = iDown;
        while (j < path.length - 1 && path[j][1] < ey) j++;
        const [x, y] = path[j];
        const sd = etroit ? -1 : cotes[i] === 'right' ? 1 : -1;
        for (let k = 3; k < 12; k++) {
          P(x + sd * k, y - k * 0.55, C.mid, S[j] + k);
          P(x + sd * k, y - k * 0.55 + 1, C.dark, S[j] + k);
        }
        return { s: S[j] + 12, x: x + sd * 13, y: y - 7 };
      });
      px.sort((a, b) => a[3] - b[3]);

      model = { W, H, px, pot: dessinerPot(potX, potY), fleurs, total: S[S.length - 1], sDown: S[iDown], yTop, potY, pixel };
      canvas.current.width = W;
      canvas.current.height = H;
      el.querySelectorAll('.bo-tl__flower').forEach((f, i) => {
        if (!fleurs[i]) return;
        f.style.left = `${fleurs[i].x * pixel}px`;
        f.style.top = `${fleurs[i].y * pixel}px`;
      });
      if (potCard.current) {
        const bord = (potX - 22) * pixel; // bord droit de la carte du pot
        potCard.current.style.top = `${(potY + 6) * pixel}px`;
        // à gauche du pot, pas plus large que la place disponible (mode étroit : à droite, comme les autres cartes)
        potCard.current.style.right = etroit ? '' : `calc(100% - ${bord}px)`;
        potCard.current.style.maxWidth = etroit ? '' : `${bord - 24}px`;
      }
      dessiner(true);
    };

    // Longueur de plante visible (s) selon le défilement : la pointe suit les 85 % de l’écran (bannières ouvertes tôt, dès que l’étape entre dans l’écran).
    const longueurVisible = () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return model.total;
      const ty = (window.innerHeight * 0.85 - wrap.current.getBoundingClientRect().top) / model.pixel;
      // 1) montée + courbe, en douceur sur ~80 px de plante
      const [ty0, ty1] = [model.potY - 40, model.potY + 40];
      const t = Math.min(1, Math.max(0, (ty - ty0) / (ty1 - ty0)));
      let s = model.sDown * t * t * (3 - 2 * t);
      // 2) descente : la pointe rattrape peu à peu la ligne des 60 %
      if (ty > ty1) {
        const tip = Math.min(ty, model.yTop + (ty - ty1) * 1.9);
        const px = model.px;
        for (let i = px.length - 1; i >= 0; i--) {
          if (px[i][1] <= tip && px[i][3] > model.sDown) { s = Math.max(s, px[i][3]); break; }
        }
      }
      return s;
    };

    const dessiner = (force) => {
      if (!model) return;
      const s = Math.max(longueurVisible(), 10); // au départ : juste une petite pousse
      if (!force && Math.abs(s - last) < 0.5) return;
      last = s;
      const g = canvas.current.getContext('2d');
      g.clearRect(0, 0, model.W, model.H);
      for (const [x, y, c] of model.pot) { g.fillStyle = c; g.fillRect(x, y, 1, 1); }
      for (const [x, y, c, ps] of model.px) {
        if (ps > s) break;
        g.fillStyle = c;
        g.fillRect(x, y, 1, 1);
      }
      setOpen(model.fleurs.filter((f) => f.s <= s).length);
    };

    const auDefilement = () => {
      if (!raf) raf = requestAnimationFrame(() => { raf = 0; dessiner(false); });
    };
    build();
    const ro = new ResizeObserver(build);
    ro.observe(wrap.current);
    window.addEventListener('scroll', auDefilement, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener('scroll', auDefilement);
      cancelAnimationFrame(raf);
    };
  }, [events.length, pixelMax, cleCotes]);

  return (
    <div ref={wrap} className="bo-tl" style={{ '--bo-tl-gap': spacing }} /* --bo-tl-px et --bo-tl-x : posés en JS selon la largeur */>
      <canvas ref={canvas} aria-hidden="true" />
      <div style={{ height: intro }} />
      {potEvent && (
        <article ref={potCard} className="bo-tl__card bo-tl__card--pot">
          <Carte etape={potEvent} />
          {potEvent.author && <div className="bo-tl__author">— {potEvent.author}</div>}
        </article>
      )}
      {events.map((ev, i) => (
        <div key={i} className={`bo-tl__item is-${sides[i]} ${i < open ? 'is-open' : ''}`}>
          <article className="bo-tl__card bo-tl__card--banniere">
            <Carte etape={ev} />
            <Embleme />
          </article>
        </div>
      ))}
      {events.map((_, i) => <PixelFlower key={i} open={i < open} />)}
    </div>
  );
}

function Carte({ etape }) {
  return (
    <>
      <div className="bo-tl__date">{etape.date}</div>
      <h3>{etape.title}</h3>
      {etape.image && <img src={etape.image} alt="" />}
      {etape.text && <p>{etape.text}</p>}
    </>
  );
}

/* Petit emblème en bas de la bannière (repris de la bannière « Progress » de la diapo) :
   chapeau à trois lobes, deux feuilles recourbées, goutte en dessous */
function Embleme() {
  return (
    <svg className="bo-tl__embleme" viewBox="0 0 40 40" aria-hidden="true">
      <path d="M20 6c-3.2 0-5 2-5.6 4.2C11.8 10 9.5 11.8 9.5 14.4c0 2.2 1.8 3.6 4 3.6h13c2.2 0 4-1.4 4-3.6 0-2.6-2.3-4.4-4.9-4.2C25 8 23.2 6 20 6Z" />
      <path d="M6 16c4.5.6 9.5 4 13 11-5.2-3.6-9.6-6-14.6-7.4L6 16Zm28 0c-4.5.6-9.5 4-13 11 5.2-3.6 9.6-6 14.6-7.4L34 16Z" />
      <path d="M20 27.5c1.6 2.3 2.2 3.9 2.2 5.2a2.2 2.2 0 0 1-4.4 0c0-1.3.6-2.9 2.2-5.2Z" />
    </svg>
  );
}

/* Fleur pixel art en 3 étapes : bouton → mi-ouverte → ouverte */
const G = 15;
function frame(d, r, core) {
  const cells = [];
  for (let y = 0; y < G; y++) {
    for (let x = 0; x < G; x++) {
      const [X, Y] = [x - 7, y - 7];
      let best = 99;
      if (d === 0) best = Math.hypot(X / 0.8, (Y + 0.5) / 1.1);
      else {
        for (let k = 0; k < 5; k++) {
          const a = -Math.PI / 2 + (k * 2 * Math.PI) / 5;
          best = Math.min(best, Math.hypot(X - d * Math.cos(a), Y - d * Math.sin(a)));
        }
      }
      let col = null;
      if (Math.hypot(X, Y) <= core) col = d ? '#e0b86a' : null;
      else if (best <= r - 1.1) col = X + Y < -3 ? '#e8604a' : '#c0392f';
      else if (best <= r) col = '#7a1a28';
      if (!col && d === 0 && best <= r) col = '#c0392f';
      if (col) cells.push([x, y, col]);
    }
  }
  return cells;
}
const FRAMES = [frame(0, 2.2, 0), frame(2.2, 2.4, 1.2), frame(3.6, 2.9, 1.7)];

function PixelFlower({ open }) {
  return (
    <svg className={`bo-tl__flower ${open ? 'is-open' : ''}`} viewBox={`0 0 ${G} ${G}`} shapeRendering="crispEdges" aria-hidden="true">
      {FRAMES.map((f, i) => (
        <g key={i} className={`f${i}`}>
          {f.map(([x, y, c]) => <rect key={`${x}-${y}`} x={x} y={y} width="1.02" height="1.02" fill={c} />)}
        </g>
      ))}
    </svg>
  );
}
