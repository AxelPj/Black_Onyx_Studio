import { useMemo } from 'react';
import './HandDrawnFrame.css';
import VideoAuto from './VideoAuto';

// Marge du masque autour du cadre (fraction de la largeur / hauteur). Doit rester égale à l'inset de .cadre-dessine__decoupe (-5 %).
const MARGE_MASQUE = 0.05;
// Le contour est calculé pour 1000 px de large : tremblement, rayon et coupes sont dans cette unité.
const LARGEUR = 1000;
const PAS = 6; // écart entre deux points du contour

// tremblement, rayon et coupe sont en px pour 1000 px de large.
// masque : une image PNG de la forme remplace le tracé (donne aussi son ratio).
// ancre : [x, y] en fractions du cadre pour le centre de la flèche (par défaut le milieu du coin bas droit coupé).
export default function HandDrawnFrame({
  src, type = 'video', ratio = 16 / 9, couleur = '#141012', epaisseur = 3.5, tremblement = 7, rayon = 28, graine = 1,
  coupe = null, coupeBasDroite = null, masque = null, ancre = null, alt = '', pixelise = true, className = '', children, ...reste
}) {
  // cleCoupes suit le contenu de `coupe` et `coupeBasDroite` (tableaux recréés à chaque rendu)
  const cleCoupes = `${coupe ? coupe.join(',') : ''}|${coupeBasDroite ? coupeBasDroite.join(',') : ''}`;
  const trace = useMemo(
    () => tracerContour({ ratio, tremblement, rayon, graine, coupe, coupeBasDroite }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [ratio, tremblement, rayon, graine, cleCoupes],
  );
  const decoupe = useMemo(() => styleMasque(trace, masque), [trace, masque]);
  const classeMedia = `cadre-dessine__media ${pixelise ? 'cadre-dessine__media--pixel' : ''}`;
  const [ancreX, ancreY] = ancre ?? ancreParDefaut(ratio, coupeBasDroite);

  return (
    <div className={`cadre-dessine ${className}`} style={{ aspectRatio: ratio, '--cadre-ancre-x': ancreX, '--cadre-ancre-y': ancreY }}>
      <div className={`cadre-dessine__decoupe ${masque ? 'cadre-dessine__decoupe--image' : ''}`} style={decoupe}>
        {/* key={src} : seul le média est recréé quand il change (fondu d'entrée), le cadre reste */}
        {type === 'image'
          ? <img key={src} className={classeMedia} src={src} alt={alt} {...reste} />
          : <VideoAuto key={src} className={classeMedia} src={src} aria-label={alt || undefined} {...reste} />}
      </div>
      {/* Le trait, posé sur le bord de la découpe (pas de trait avec une forme en image) */}
      {!masque && <Trait trace={trace} couleur={couleur} epaisseur={epaisseur} />}
      {children}
    </div>
  );
}

function Trait({ trace, couleur, epaisseur }) {
  return (
    <svg className="cadre-dessine__trait" viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path d={trace} fill="none" stroke={couleur} strokeWidth={epaisseur} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

// Découpe par masque CSS (SVG en data-URL) : fonctionne sur tous les navigateurs, y compris Safari,
// contrairement à clip-path: url(#…) sur une vidéo. La zone du masque déborde de 5 % (MARGE_MASQUE)
// pour que les bosses du trait vers l'extérieur restent remplies jusqu'au trait.
// Forme fournie en image (PNG : opaque = visible) : elle remplace le tracé, sans trait par-dessus.
function styleMasque(trace, masque) {
  const boite = `${-MARGE_MASQUE} ${-MARGE_MASQUE} ${1 + 2 * MARGE_MASQUE} ${1 + 2 * MARGE_MASQUE}`;
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='${boite}' preserveAspectRatio='none'><path d='${trace}' fill='black'/></svg>`;
  const url = masque ? `url("${masque}")` : `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;

  return { WebkitMaskImage: url, maskImage: url };
}

// Point d'accroche pour les enfants (NextArrow) : milieu de la diagonale du bas droit, en fraction du cadre.
// Sans coupe en bas à droite : le coin bas droit.
function ancreParDefaut(ratio, coupeBasDroite) {
  const hauteur = LARGEUR / ratio;
  const [largeurCoupe, hauteurCoupe] = coupeBasDroite ?? [0, 0];

  return [1 - largeurCoupe / 2 / LARGEUR, 1 - hauteurCoupe / 2 / hauteur];
}

/* Petit générateur pseudo-aléatoire : même graine = même tracé à chaque rendu. */
function aleatoire(graine) {
  let etat = graine >>> 0 || 1;

  return () => ((etat = (etat * 1664525 + 1013904223) >>> 0) / 4294967296);
}

// Contour tremblé en coordonnées 0–1 (objectBoundingBox), calculé pour 1000 px de large et le ratio donné :
// comme ça le tremblement a la même amplitude en largeur et en hauteur.
// Décalage vers l'intérieur/extérieur : ondulation lente + petits à-coups, comme un trait à main levée.
function tracerContour({ ratio, tremblement, rayon, graine, coupe, coupeBasDroite }) {
  const hauteur = LARGEUR / ratio;
  const r = Math.min(rayon, LARGEUR / 2, hauteur / 2);
  const hasard = aleatoire(graine);
  const phases = [hasard(), hasard(), hasard()].map((p) => p * Math.PI * 2);
  const points = pointsContour(hauteur, r, borneCoupe(coupe, hauteur, r), borneCoupe(coupeBasDroite, hauteur, r));
  const segments = points.map(([x, y, nx, ny], i) => {
    const t = (i / points.length) * Math.PI * 2;
    const ondulation = 0.45 * Math.sin(t * 3 + phases[0]) + 0.3 * Math.sin(t * 11 + phases[1]) + 0.25 * Math.sin(t * 29 + phases[2]);
    const ecart = tremblement * ondulation + tremblement * 0.35 * (hasard() - 0.5);

    return `${i ? 'L' : 'M'}${((x + nx * ecart) / LARGEUR).toFixed(4)} ${((y + ny * ecart) / hauteur).toFixed(4)}`;
  });

  return segments.join(' ') + 'Z';
}

// Coupe d'un coin [largeur, hauteur] (en px pour 1000 px de large), bornée au cadre ; [0, 0] sans coupe
function borneCoupe(coupe, hauteur, r) {
  return coupe ? [Math.min(coupe[0], LARGEUR - r), Math.min(coupe[1], hauteur - r)] : [0, 0];
}

// Points [x, y, normale x, normale y] sur le pourtour d'un rectangle arrondi, dans le sens des aiguilles d'une montre.
// coupe : coin haut gauche coupé en diagonale ; coupeBas : coin bas droit, même principe.
function pointsContour(H, r, [coupeL, coupeH], [basL, basH]) {
  const W = LARGEUR;
  const avecCoupe = coupeL > 0 && coupeH > 0;
  const avecCoupeBas = basL > 0 && basH > 0;
  const points = [];

  for (let x = avecCoupe ? coupeL : r; x < W - r; x += PAS) {
    points.push([x, 0, 0, -1]);
  }
  points.push(...pointsArc(W - r, r, -Math.PI / 2, r));
  for (let y = r; y < (avecCoupeBas ? H - basH : H - r); y += PAS) {
    points.push([W, y, 1, 0]);
  }
  points.push(...(avecCoupeBas ? pointsDiagonale(W, H - basH, -basL, basH, basH, basL) : pointsArc(W - r, H - r, 0, r)));
  for (let x = avecCoupeBas ? W - basL : W - r; x > r; x -= PAS) {
    points.push([x, H, 0, 1]);
  }
  points.push(...pointsArc(r, H - r, Math.PI / 2, r));
  for (let y = H - r; y > (avecCoupe ? coupeH : r); y -= PAS) {
    points.push([0, y, -1, 0]);
  }
  points.push(...(avecCoupe ? pointsDiagonale(0, coupeH, coupeL, -coupeH, -coupeH, -coupeL) : pointsArc(r, r, Math.PI, r)));
  return points;
}

// Quart de cercle (coin arrondi) de centre (cx, cy), à partir de l'angle depart
function pointsArc(cx, cy, depart, r) {
  const n = Math.max(3, Math.round((Math.PI / 2) * r / PAS));
  const points = [];

  for (let i = 0; i < n; i++) {
    const a = depart + (i / n) * (Math.PI / 2);

    points.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r, Math.cos(a), Math.sin(a)]);
  }
  return points;
}

// Diagonale de (x0, y0) à (x0 + dx, y0 + dy), normale vers l'extérieur (nx, ny) / longueur
function pointsDiagonale(x0, y0, dx, dy, nx, ny) {
  const longueur = Math.hypot(dx, dy);
  const n = Math.max(2, Math.round(longueur / PAS));
  const points = [];

  for (let i = 0; i < n; i++) {
    points.push([x0 + (i / n) * dx, y0 + (i / n) * dy, nx / longueur, ny / longueur]);
  }
  return points;
}
