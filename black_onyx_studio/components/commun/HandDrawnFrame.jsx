import { useMemo } from 'react';
import './HandDrawnFrame.css';

// Marge du masque autour du cadre (fraction de la largeur / hauteur). Doit rester égale à l'inset de .cadre-dessine__decoupe (-5 %).
const MASK_PAD = 0.05;

/* Petit générateur pseudo-aléatoire : même `seed` = même tracé à chaque rendu. */
function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

/**
 * Contour tremblé, en coordonnées 0–1 (objectBoundingBox).
 * Calculé pour une largeur de référence de 1000 px et le ratio donné,
 * pour que le tremblement ait la même amplitude en largeur et en hauteur.
 */
function buildPath({ ratio, wobble, radius, seed, cut, cutBottomRight }) {
  const W = 1000;
  const H = W / ratio;
  const r = Math.min(radius, W / 2, H / 2);
  const rand = rng(seed);
  const phases = [rand(), rand(), rand()].map((p) => p * Math.PI * 2);

  // Points sur le pourtour d'un rectangle arrondi
  const pts = [];
  const step = 6;
  const push = (x, y, nx, ny) => pts.push([x, y, nx, ny]);
  const arc = (cx, cy, a0) => {
    const n = Math.max(3, Math.round((Math.PI / 2) * r / step));
    for (let i = 0; i < n; i++) {
      const a = a0 + (i / n) * (Math.PI / 2);
      push(cx + Math.cos(a) * r, cy + Math.sin(a) * r, Math.cos(a), Math.sin(a));
    }
  };
  // Coin haut gauche coupé en diagonale (cut = [largeur, hauteur] de la coupe, en px pour 1000 px de large)
  const [cutW, cutH] = cut ? [Math.min(cut[0], W - r), Math.min(cut[1], H - r)] : [0, 0];
  const hasCut = cutW > 0 && cutH > 0;
  const topStart = hasCut ? cutW : r;
  const leftEnd = hasCut ? cutH : r;
  // Coin bas droit, même principe (cutBottomRight = [largeur, hauteur])
  const [cutBW, cutBH] = cutBottomRight
    ? [Math.min(cutBottomRight[0], W - r), Math.min(cutBottomRight[1], H - r)]
    : [0, 0];
  const hasCutBottom = cutBW > 0 && cutBH > 0;
  const rightEnd = hasCutBottom ? H - cutBH : H - r;
  const bottomStart = hasCutBottom ? W - cutBW : W - r;

  for (let x = topStart; x < W - r; x += step) push(x, 0, 0, -1);
  arc(W - r, r, -Math.PI / 2);
  for (let y = r; y < rightEnd; y += step) push(W, y, 1, 0);
  if (hasCutBottom) {
    // Diagonale de (W, H - cutBH) à (W - cutBW, H), normale vers l'extérieur (bas droit)
    const len = Math.hypot(cutBW, cutBH);
    const n = Math.max(2, Math.round(len / step));
    for (let i = 0; i < n; i++) {
      const t = i / n;
      push(W - t * cutBW, H - cutBH + t * cutBH, cutBH / len, cutBW / len);
    }
  } else {
    arc(W - r, H - r, 0);
  }
  for (let x = bottomStart; x > r; x -= step) push(x, H, 0, 1);
  arc(r, H - r, Math.PI / 2);
  for (let y = H - r; y > leftEnd; y -= step) push(0, y, -1, 0);
  if (hasCut) {
    // Diagonale de (0, cutH) à (cutW, 0), normale vers l'extérieur (haut gauche)
    const len = Math.hypot(cutW, cutH);
    const n = Math.max(2, Math.round(len / step));
    for (let i = 0; i < n; i++) {
      const t = i / n;
      push(t * cutW, cutH * (1 - t), -cutH / len, -cutW / len);
    }
  } else {
    arc(r, r, Math.PI);
  }

  // Décalage vers l'intérieur/extérieur : ondulation lente + petits à-coups, comme un trait à main levée
  const total = pts.length;
  const d = pts.map(([x, y, nx, ny], i) => {
    const t = (i / total) * Math.PI * 2;
    const off =
      wobble * (0.45 * Math.sin(t * 3 + phases[0]) + 0.3 * Math.sin(t * 11 + phases[1]) + 0.25 * Math.sin(t * 29 + phases[2])) +
      wobble * 0.35 * (rand() - 0.5);
    const px = (x + nx * off) / W;
    const py = (y + ny * off) / H;
    return `${i ? 'L' : 'M'}${px.toFixed(4)} ${py.toFixed(4)}`;
  });
  return d.join(' ') + 'Z';
}

/**
 * Cadre « tracé à la main » : un trait noir tremblé qui devient le contour de l'image ou de la vidéo.
 * Fixe (aucune animation).
 *
 * Props
 *   src        image ou vidéo
 *   type       'video' (par défaut) | 'image'
 *   ratio      largeur / hauteur (16 / 9 par défaut)
 *   color      couleur du trait (#141012)
 *   thickness  épaisseur du trait en px (3.5)
 *   wobble     amplitude du tremblement en px, pour 1000 px de large (7)
 *   radius     arrondi des coins en px, pour 1000 px de large (28)
 *   seed       change la forme du tracé (1)
 *   cut        coin haut gauche coupé en diagonale : [largeur, hauteur] en px pour 1000 px de large (aucun par défaut)
 *   cutBottomRight  coin bas droit coupé en diagonale, même format (aucun par défaut)
 *   maskSrc   (optionnel) image de la forme (PNG, opaque = visible) : remplace le tracé tremblé, sans trait.
 *             Donner aussi `ratio` = largeur / hauteur de l'image.
 *   anchor    (optionnel) [x, y] en fractions du cadre : centre de la flèche (enfant NextArrow).
 *             Par défaut : le milieu du coin bas droit coupé.
 *   alt        texte alternatif (image) ou aria-label (vidéo)
 *   pixelated  garde les pixels nets (true)
 *   children   contenu posé sur le cadre (ex. <NextArrow />, accrochée au milieu de la diagonale du bas)
 *   ...rest    transmis à la balise <video> ou <img> (poster, onClick…)
 */
export default function HandDrawnFrame({
  src,
  type = 'video',
  ratio = 16 / 9,
  color = '#141012',
  thickness = 3.5,
  wobble = 7,
  radius = 28,
  seed = 1,
  cut = null,
  cutBottomRight = null,
  maskSrc = null,
  anchor = null,
  alt = '',
  pixelated = true,
  className = '',
  children,
  ...rest
}) {
  const cutKey = `${cut ? cut.join(',') : ''}|${cutBottomRight ? cutBottomRight.join(',') : ''}`;
  // cutKey suit le contenu de `cut` et `cutBottomRight` (tableaux recréés à chaque rendu)
  const d = useMemo(
    () => buildPath({ ratio, wobble, radius, seed, cut, cutBottomRight }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [ratio, wobble, radius, seed, cutKey],
  );
  // Découpe par masque CSS (SVG en data-URL) : fonctionne sur tous les navigateurs, y compris Safari,
  // contrairement à clip-path: url(#…) sur une vidéo. La zone du masque déborde de 5 % (MASK_PAD)
  // pour que les bosses du trait vers l'extérieur restent remplies jusqu'au trait.
  const mask = useMemo(() => {
    if (maskSrc) {
      // Forme fournie en image (PNG : opaque = visible) : elle remplace le tracé, sans trait par-dessus
      const url = `url("${maskSrc}")`;
      return { WebkitMaskImage: url, maskImage: url };
    }
    const vb = `${-MASK_PAD} ${-MASK_PAD} ${1 + 2 * MASK_PAD} ${1 + 2 * MASK_PAD}`;
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='${vb}' preserveAspectRatio='none'><path d='${d}' fill='black'/></svg>`;
    const url = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
    return { WebkitMaskImage: url, maskImage: url };
  }, [d, maskSrc]);

  const mediaClass = `cadre-dessine__media ${pixelated ? 'cadre-dessine__media--pixel' : ''}`;

  // Point d'accroche pour les enfants (NextArrow) : milieu de la diagonale du bas droit, en fraction du cadre.
  // Sans coupe en bas à droite : le coin bas droit.
  const H = 1000 / ratio;
  const [bw, bh] = cutBottomRight ? [cutBottomRight[0], cutBottomRight[1]] : [0, 0];
  const [ax, ay] = anchor ?? [1 - bw / 2 / 1000, 1 - bh / 2 / H];
  const ancre = { '--cadre-ancre-x': ax, '--cadre-ancre-y': ay };

  return (
    <div className={`cadre-dessine ${className}`} style={{ aspectRatio: ratio, ...ancre }}>
      <div className={`cadre-dessine__decoupe ${maskSrc ? 'cadre-dessine__decoupe--image' : ''}`} style={mask}>
        {/* key={src} : seul le média est recréé quand il change (fondu d'entrée), le cadre reste */}
        {type === 'image' ? (
          <img key={src} className={mediaClass} src={src} alt={alt} {...rest} />
        ) : (
          <video key={src} className={mediaClass} src={src} autoPlay muted loop playsInline aria-label={alt || undefined} {...rest} />
        )}
      </div>

      {/* Le trait, posé sur le bord de la découpe (pas de trait avec une forme en image) */}
      {!maskSrc && <svg className="cadre-dessine__trait" viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <path d={d} fill="none" stroke={color} strokeWidth={thickness} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      </svg>}
      {children}
    </div>
  );
}
