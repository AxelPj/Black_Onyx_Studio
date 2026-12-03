// Données relevées image par image dans intro test.aseprite.
// Chaque entrée : [ms depuis le début du GIF, niveau 0–1, pente de la surface, ondulation en pixels du GIF]
// Le niveau suit la couleur qui quitte le logo « Black Onyx Studio » (le logo se vide = la page se remplit).
const RAW_FILL_KEYS = [
  [10940, 0.055, -0.067, 0.6],
  [11020, 0.098, -0.043, 1],
  [11100, 0.157, -0.024, 2.3],
  [11180, 0.164, 0.04, 5.2],
  [11260, 0.193, 0.042, 5.5],
  [11340, 0.249, 0.033, 5.8],
  [11420, 0.294, 0.024, 5.8],
  [11500, 0.353, 0.027, 6.1],
  [11580, 0.393, 0.032, 5.7],
  [11660, 0.459, 0.023, 6.1],
  [11740, 0.54, 0.03, 4.8],
  [11820, 0.595, 0.022, 5.1],
  [11900, 0.637, 0.012, 1.7],
  [11980, 0.718, -0.004, 0.9],
  [12060, 0.788, 0.039, 1.8],
  [12140, 0.824, 0.031, 2],
  [12220, 0.854, 0.02, 2.2],
  [12300, 0.911, -0.016, 2.4],
  [12380, 0.949, -0.019, 1.7],
  [12460, 0.971, -0.004, 1],
  [12540, 0.985, 0.01, 0.4],
  [12620, 0.992, 0, 0],
];

// Les images 123 à 144 du GIF (le logo qui se vide) ont été passées de 80 ms à 110 ms
// pour ralentir la scène. Le remplissage est étiré du même rapport pour rester synchronisé.
// Si tu changes encore la durée de ces images dans le GIF, mets à jour ce rapport.
export const FILL_SLOWDOWN = 110 / 80;

const FILL_START_MS = RAW_FILL_KEYS[0][0];
const stretch = (t) => Math.round(FILL_START_MS + (t - FILL_START_MS) * FILL_SLOWDOWN);

export const FILL_KEYS = RAW_FILL_KEYS.map(([t, ...rest]) => [stretch(t), ...rest]);

// Moment où le GIF s'arrête sur le titre blanc.
export const GIF_END_MS = stretch(12700);

// Taille native du GIF (pour convertir 1 pixel du GIF en pixels écran).
export const GIF_WIDTH = 460;
export const GIF_HEIGHT = 258;

const MARGIN = 80; // place au-dessus du niveau pour la pente et l'ondulation

/**
 * Calcule la surface du liquide pour une image donnée.
 * Retourne le clip-path en escalier, en coordonnées de la page entière :
 * le même découpage peut ainsi s'appliquer au fond ET au logo du header,
 * qui se remplissent exactement au même endroit.
 */
export function computeSurface({ index, level, slope, amp, pageWidth, pageHeight, gifWidth }) {
  const W = pageWidth;
  const P = Math.max(2, gifWidth / GIF_WIDTH); // 1 pixel du GIF à l'écran
  const phase = index * 0.9;
  const wavelength = W * 0.6;
  const top = pageHeight - Math.round(level * pageHeight + MARGIN); // haut du calque dans la page
  const points = ['0px 100%'];

  for (let x = 0; x < W; x += P * 2) {
    const raw = MARGIN + slope * (x - W / 2) + amp * P * Math.sin((2 * Math.PI * x) / wavelength + phase);
    const y = top + Math.round(raw / P) * P; // escalier « pixel art »
    points.push(`${x.toFixed(1)}px ${y.toFixed(1)}px`, `${(x + P * 2).toFixed(1)}px ${y.toFixed(1)}px`);
  }
  points.push(`${W}px 100%`);

  return {
    clipPath: `polygon(${points.join(',')})`,
    poured: level > 0.9,
  };
}
