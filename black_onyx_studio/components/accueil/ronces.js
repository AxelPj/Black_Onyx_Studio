/**
 * Ronces dessinées en SVG : séparateurs entre les sections (voir SeparateurRonces.jsx).
 * Tirage pseudo-aléatoire à graine fixe : même dessin côté serveur et navigateur.
 * Toutes les mesures sont dans les unités du viewBox (≈ px à 1440 px de large).
 */

// Générateur pseudo-aléatoire (mulberry32) : même graine = mêmes ronces.
function aleatoire(graine) {
  let s = graine | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const r1 = (n) => Math.round(n * 10) / 10;
const pt = (p) => `${r1(p[0])} ${r1(p[1])}`;

// Une épine : triangle légèrement courbé, posé sur le bord de la tige, penché vers le bout de la branche.
function epine(p, dir, side, w, rand) {
  const t = [Math.cos(dir), Math.sin(dir)];
  const n = [-t[1] * side, t[0] * side];
  const len = 7 + rand() * 9;
  const base = 2.2 + rand() * 1.8;
  const lean = 0.35 + rand() * 0.6;
  const pied = [p[0] + n[0] * w * 0.6, p[1] + n[1] * w * 0.6];
  const a = [pied[0] - t[0] * base, pied[1] - t[1] * base];
  const b = [pied[0] + t[0] * base, pied[1] + t[1] * base];
  const tip = [pied[0] + (n[0] + t[0] * lean) * len, pied[1] + (n[1] + t[1] * lean) * len];
  const c = [(a[0] + tip[0]) / 2 - t[0] * 1.5, (a[1] + tip[1]) / 2 - t[1] * 1.5]; // creux côté arrière
  return `M${pt(a)} Q${pt(c)} ${pt(tip)} L${pt(b)} Z`;
}

/**
 * Une branche : part de `depart` et suit `guide(x, t)` qui renvoie { y, pente }
 * (la ligne que la tige essaie de suivre). Elle s'en écarte en dérivant (biais), puis y revient.
 * Renvoie { chemins (tige + épines + brindilles), centre (points de la tige) }.
 *   effile  true = épaisse à la base, fine au bout ; false = épaisseur presque constante.
 */
function branche({ depart, longueur, guide, rand, largeur = 3.8, pas = 9, derive = 0.34, brindilles = true, effile = true, freqBrindilles = 0.16 }) {
  const points = [];
  let p = [...depart];
  let biais = 0;
  const n = Math.max(2, Math.round(longueur / pas));
  for (let i = 0; i <= n; i++) {
    const g = guide(p[0], i / n);
    // Le biais se promène (ronce qui part de travers), rappelé vers la ligne guide.
    biais += (rand() - 0.5) * 0.24;
    biais = Math.max(-derive, Math.min(derive, biais * 0.97));
    const rappel = g.y === undefined ? 0 : Math.max(-0.3, Math.min(0.3, (g.y - p[1]) * 0.02));
    const dir = Math.atan(g.pente) + biais + rappel;
    points.push({ p: [...p], dir });
    p = [p[0] + Math.cos(dir) * pas, p[1] + Math.sin(dir) * pas];
  }

  const gauche = [];
  const droite = [];
  const epines = [];
  const autres = [];
  let prochaine = 6 + rand() * 10;
  let parcouru = 0;
  let side = rand() < 0.5 ? 1 : -1;
  points.forEach(({ p: q, dir }, i) => {
    const t = i / n;
    const w = effile
      ? 0.5 + largeur * Math.pow(1 - t, 0.7) * Math.min(1, 0.35 + t * 6) // effilée aux deux bouts, surtout au bout
      : largeur * (0.8 + 0.2 * Math.sin(i * 0.7 + largeur)); // légère irrégularité
    const nx = -Math.sin(dir);
    const ny = Math.cos(dir);
    gauche.push([q[0] + nx * w, q[1] + ny * w]);
    droite.push([q[0] - nx * w, q[1] - ny * w]);
    parcouru += pas;
    if (parcouru >= prochaine && t > 0.04 && t < 0.97) {
      parcouru = 0;
      prochaine = 11 + rand() * 18;
      side = rand() < 0.72 ? -side : side;
      epines.push(epine(q, dir, side, w, rand));
      // De temps en temps, une brindille qui part en biais.
      if (brindilles && t > 0.05 && t < 0.95 && rand() < freqBrindilles) {
        const angle = dir + side * (0.5 + rand() * 0.5);
        const sous = branche({
          depart: [q[0] + nx * w * side * 0.3, q[1] + ny * w * side * 0.3],
          longueur: 22 + rand() * 30,
          guide: () => ({ pente: Math.tan(angle) }),
          rand,
          largeur: w * 0.55,
          pas: 6,
          derive: 0.12,
          brindilles: false,
        });
        autres.push(...sous.chemins);
      }
    }
  });

  const contour = [...gauche, ...droite.reverse()];
  const tige = `M${contour.map(pt).join(' L')} Z`;
  return { chemins: [tige, ...epines, ...autres], centre: points.map(({ p: q }) => q) };
}

/**
 * Séparateur en ronces, dessiné pour un viewBox 1440 × hauteur, bord de la section en y = 0.
 * La couleur remplit tout ce qui est au-dessus de la ronce principale ; la ronce et ses épines
 * mordent dans la section voisine.
 *   ligne   points [x, y] de la ligne que suit la ronce (une ligne brisée = ronce en biais, avec un coude)
 *   graine  change-la pour tirer une autre forme
 * Renvoie { fond, chemins }.
 */
export function separateurRonces({ ligne, graine = 1, largeur = 5 }) {
  const rand = aleatoire(graine);
  const yLigne = (x) => {
    const i = Math.min(ligne.length - 1, Math.max(1, ligne.findIndex(([px]) => px >= x)));
    const [x0, y0] = ligne[i - 1];
    const [x1, y1] = ligne[i];
    return y0 + ((x - x0) * (y1 - y0)) / (x1 - x0);
  };
  const pente = (x) => (yLigne(x + 2) - yLigne(x - 2)) / 4;
  const depart = [-40, yLigne(-40)];

  // Ronce principale : son bord haut se fond dans la couleur, ses épines dépassent en bas.
  const principale = branche({
    depart, longueur: 1600, rand, largeur, effile: false, derive: 0.16, freqBrindilles: 0.22,
    guide: (x) => ({ y: yLigne(x), pente: pente(x) }),
  });
  // Ronce secondaire, plus fine, qui s'enroule autour de la principale.
  const phase = rand() * 6;
  const secondaire = branche({
    depart: [-40, yLigne(-40) + 6], longueur: 1600, rand, largeur: largeur * 0.5, effile: false, derive: 0.2, freqBrindilles: 0.1,
    guide: (x) => ({ y: yLigne(x) + 4 + 11 * Math.sin(x / 150 + phase), pente: pente(x) + 0.07 * Math.cos(x / 150 + phase) }),
  });

  const c = principale.centre;
  const fond = `M${pt([c[0][0], -10])} L${pt([c[c.length - 1][0], -10])} L${[...c].reverse().map(pt).join(' L')} Z`;
  return { fond, chemins: [...principale.chemins, ...secondaire.chemins] };
}
