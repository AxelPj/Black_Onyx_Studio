// Personnages animés (PersosSol.jsx) éparpillés sur le sol d'un décor 480 × 270 : bannière de la page Studio
// (studio/hero/fond.webp) et fond de la section Soutiens de la page du jeu (dawnfall/foret.webp), même scène.
// Toutes les images sont dans une seule planche : public/studio/hero/personnages.webp (594 × 942), tirée des GIF
// « tutoriel - all idles and stills » (Wonder = wonder_spin) : une ligne par personnage, ses images de gauche à droite,
// rognées au plus juste, avec 1 px vide entre deux images et entre deux lignes.
// x, y : place des pieds en pixels du paysage (le bas de l'image = les pieds) ; l × h : taille d'une image ;
// centre : milieu du personnage en largeur ; fy : haut de sa ligne dans la planche ; n : nombre d'images ;
// duree : un tour d'animation (ms) ; decalage (ms) : chaque personnage démarre ailleurs dans son animation,
// pour qu'ils ne bougent pas tous ensemble.
// Pour déplacer un personnage, change x et y, puis garde la liste triée par y (du fond vers l'avant : ceux de devant
// passent par-dessus). Les planches sont à régénérer si les GIF changent.
// soutiens : [x, y] à la place de x, y dans la section Soutiens (forêt), là où la place du Studio tombe mal (arbre…).
export const PLANCHE = { src: '/studio/hero/personnages.webp', l: 594, h: 942 };

export const PERSOS = [
  { nom: 'eleanor', x: 55, y: 138, l: 20, h: 37, centre: 10, fy: 0, n: 16, duree: 1600, decalage: 0, soutiens: [74, 147] },
  { nom: 'algernon', x: 20, y: 152, l: 20, h: 40, centre: 10, fy: 38, n: 16, duree: 2400, decalage: 1483 },
  { nom: 'conrad', x: 95, y: 160, l: 18, h: 38, centre: 9, fy: 79, n: 16, duree: 1600, decalage: 378 },
  { nom: 'liesel', x: 230, y: 166, l: 18, h: 37, centre: 9, fy: 118, n: 16, duree: 1600, decalage: 1367 },
  { nom: 'klaas', x: 410, y: 167, l: 21, h: 38, centre: 10.5, fy: 156, n: 16, duree: 1600, decalage: 755 },
  { nom: 'evrard', x: 135, y: 168, l: 20, h: 41, centre: 10, fy: 195, n: 16, duree: 1600, decalage: 144 },
  { nom: 'hagen', x: 300, y: 168, l: 22, h: 40, centre: 11, fy: 237, n: 16, duree: 1600, decalage: 1133 },
  { nom: 'falk', x: 455, y: 171, l: 20, h: 24, centre: 10, fy: 278, n: 16, duree: 1600, decalage: 522 },
  { nom: 'morgane', x: 360, y: 172, l: 20, h: 36, centre: 10, fy: 303, n: 16, duree: 1600, decalage: 1511 },
  { nom: 'ceban', x: 215, y: 181, l: 20, h: 39, centre: 10, fy: 340, n: 16, duree: 1600, decalage: 900 },
  { nom: 'grandfather', x: 125, y: 183, l: 19, h: 39, centre: 9.5, fy: 380, n: 16, duree: 1600, decalage: 289 },
  { nom: 'dorothy', x: 305, y: 184, l: 18, h: 35, centre: 9, fy: 420, n: 16, duree: 1600, decalage: 1277 },
  { nom: 'melinda', x: 395, y: 185, l: 22, h: 33, centre: 11, fy: 456, n: 16, duree: 1600, decalage: 666 },
  { nom: 'alice', x: 35, y: 186, l: 16, h: 34, centre: 8, fy: 490, n: 16, duree: 1600, decalage: 55 },
  { nom: 'grandmother', x: 170, y: 188, l: 19, h: 38, centre: 9.5, fy: 525, n: 16, duree: 1600, decalage: 1044 },
  { nom: 'gilbert', x: 80, y: 190, l: 20, h: 36, centre: 10, fy: 564, n: 16, duree: 1600, decalage: 433 },
  { nom: 'libert', x: 350, y: 191, l: 18, h: 37, centre: 9, fy: 601, n: 16, duree: 1600, decalage: 1422 },
  { nom: 'peter', x: 260, y: 192, l: 19, h: 37, centre: 9.5, fy: 639, n: 16, duree: 2400, decalage: 1216 },
  { nom: 'fergus', x: 440, y: 192, l: 22, h: 39, centre: 11, fy: 677, n: 16, duree: 1600, decalage: 199 },
  { nom: 'bertil', x: 160, y: 207, l: 14, h: 25, centre: 7, fy: 717, n: 16, duree: 1600, decalage: 577 },
  { nom: 'mihail', x: 420, y: 208, l: 16, h: 25, centre: 8, fy: 743, n: 16, duree: 1600, decalage: 1566 },
  { nom: 'wonder', x: 207, y: 209, l: 26, h: 25, centre: 13, fy: 769, n: 22, duree: 3020, decalage: 1802 },
  { nom: 'alexander_young', x: 273, y: 209, l: 16, h: 26, centre: 8, fy: 795, n: 16, duree: 1600, decalage: 1188 },
  { nom: 'innocent', x: 335, y: 212, l: 22, h: 33, centre: 11, fy: 822, n: 16, duree: 1600, decalage: 344 },
  { nom: 'michael_young', x: 240, y: 214, l: 14, h: 25, centre: 7, fy: 856, n: 16, duree: 1600, decalage: 721 },
  { nom: 'cad', x: 124, y: 221, l: 35, h: 35, centre: 17.5, fy: 882, n: 16, duree: 1600, decalage: 110 },
  { nom: 'ashley', x: 380, y: 224, l: 14, h: 24, centre: 7, fy: 918, n: 16, duree: 1600, decalage: 1333 },
];
