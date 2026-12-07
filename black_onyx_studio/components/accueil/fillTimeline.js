// Données relevées image par image dans intro test.aseprite, recalées sur le GIF
// raccourci (il commence quand le titre apparaît : 10 380 ms de l'original).
// Chaque entrée : [ms depuis le début du GIF, niveau 0–1, pente de la surface, ondulation en pixels du GIF]
// Le niveau suit la couleur qui quitte le logo « Black Onyx Studio » (le logo se vide = la page se remplit).
const RAW_FILL_KEYS = [
  [560, 0.055, -0.067, 0.6],
  [640, 0.098, -0.043, 1],
  [720, 0.157, -0.024, 2.3],
  [800, 0.164, 0.04, 5.2],
  [880, 0.193, 0.042, 5.5],
  [960, 0.249, 0.033, 5.8],
  [1040, 0.294, 0.024, 5.8],
  [1120, 0.353, 0.027, 6.1],
  [1200, 0.393, 0.032, 5.7],
  [1280, 0.459, 0.023, 6.1],
  [1360, 0.54, 0.03, 4.8],
  [1440, 0.595, 0.022, 5.1],
  [1520, 0.637, 0.012, 1.7],
  [1600, 0.718, -0.004, 0.9],
  [1680, 0.788, 0.039, 1.8],
  [1760, 0.824, 0.031, 2],
  [1840, 0.854, 0.02, 2.2],
  [1920, 0.911, -0.016, 2.4],
  [2000, 0.949, -0.019, 1.7],
  [2080, 0.971, -0.004, 1],
  [2160, 0.985, 0.01, 0.4],
  [2240, 0.992, 0, 0],
];


export const FILL_SLOWDOWN = 110 / 80;

const FILL_START_MS = RAW_FILL_KEYS[0][0];
const stretch = (t) => Math.round(FILL_START_MS + (t - FILL_START_MS) * FILL_SLOWDOWN);

export const FILL_KEYS = RAW_FILL_KEYS.map(([t, ...rest]) => [stretch(t), ...rest]);

// Moment où le GIF s'arrête sur le titre blanc.
export const GIF_END_MS = stretch(2320);

// Remplissage piloté par le gobelin qui boit la potion (gobelin-potion.gif, 3,9 s).
// Le GIF commence par l'allumage de la lumière (ALLUMAGE_MS), puis le gobelin boit, puis la lumière s'éteint.
// Niveau = part de la potion déjà bue, mesurée image par image (pixels rouges du liquide).
// Même format : [ms depuis le début du gobelin (après l'allumage), niveau 0–1, pente, ondulation].
// Niveau 1 = page pleine.
export const ALLUMAGE_MS = 540; // éteint 300 ms, faible 80, éteint 80, faible 80, puis allumé
const GOBELIN_FILL_KEYS_BRUTS = [
  [1200, 0.017, 0.03, 1.0],
  [1280, 0.046, -0.02, 1.6],
  [1360, 0.078, 0.03, 1.8],
  [1440, 0.123, -0.02, 2.6],
  [1520, 0.168, 0.03, 2.6],
  [1600, 0.209, -0.02, 2.2],
  [1680, 0.312, 0.03, 5.9],
  [1760, 0.425, -0.02, 6],
  [1840, 0.507, 0.03, 4.6],
  [1920, 0.631, -0.02, 6],
  [2000, 0.731, 0.03, 5.7],
  [2080, 0.822, -0.02, 5.1],
  [2160, 0.875, 0.03, 3.0],
  [2240, 0.927, -0.02, 2.9],
  [2320, 0.966, 0.03, 2.2],
  [2400, 1, 0, 0],
];
export const GOBELIN_FILL_KEYS = GOBELIN_FILL_KEYS_BRUTS.map(([t, ...rest]) => [t + ALLUMAGE_MS, ...rest]);

// Taille native du GIF (pour convertir 1 pixel du GIF en pixels écran).
export const GIF_WIDTH = 364;
export const GIF_HEIGHT = 148;

const MARGIN = 80; // place au-dessus du niveau pour la pente et l'ondulation

/**
 * Calcule la surface du liquide pour une image donnée.
 * Retourne le clip-path en escalier, en coordonnées de la section entière
 * (le calque de remplissage couvre toute la section).
 * Le remplissage monte de bas en haut.
 */
export function computeSurface({ index, level, slope, amp, pageWidth, pageHeight, gifWidth }) {
  const W = pageWidth;
  const P = Math.max(2, gifWidth / GIF_WIDTH); // 1 pixel du GIF à l'écran
  const phase = index * 0.9;
  const wavelength = W * 0.6;
  const top = pageHeight - Math.round(level * pageHeight + MARGIN); // haut du liquide dans la section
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
