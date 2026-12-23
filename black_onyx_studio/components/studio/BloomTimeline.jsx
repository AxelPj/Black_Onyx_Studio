'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import './BloomTimeline.css';

// La tige sort du pot, part en arc vers la droite (tige-debut) puis descend la page en enchaînant des bouts de tige
// (tige-a : bouton à gauche, rose à droite ; tige-b : l'inverse). À chaque étape une rose s'ouvre du côté de sa carte
// et la bannière se déroule ; quand tu remontes, tout se replie.
// etapes[0] c'est le pot, affiché direct. intro = l'espace avant le haut de la tige.

// Coordonnées dans les dessins d'origine (calques de 2160 × 3840 px) : toutes les mesures ci-dessous en dépendent.
const ART = {
  haut: 151,                                  // haut de l'arc de la tige
  pot: { x: 237, y: 447, w: 903, h: 1299 },   // pot.webp (recadré)
  debut: { x: 653, y: 151, w: 1243, h: 963 }, // tige-debut.webp : du bord du pot jusqu'au début de la descente
  finDebut: 1113,                             // bas de tige-debut
  bordPot: 447,                               // haut du pot : la tige commence à pousser là
  seg: { x: 1230, w: 670, h: 1599, haut: 861, periode: 1312 }, // segments : même bas, ils s'enchaînent tous les 1312 px
  axe: 1550,                                  // axe vertical de la tige
  bordDroit: 1900,                            // bord droit des roses de droite
  rose: 400,                                  // largeur d'une rose éclose
  // Bouton de chaque segment (centre, relatif au haut du segment) : la rose éclot dessus.
  // tige-a → bouton à gauche, tige-b → bouton à droite
  roses: { a: { x: 1350, dy: 776 }, b: { x: 1732, dy: 732 } },
};
// Découpe de l'arc qui suit le trajet de la tige : d'abord la partie haute de gauche à droite,
// puis le crochet de droite de haut en bas (sinon son bas apparaît avant le haut de l'arc).
const ARC_COUPE = 0.6;  // hauteur (fraction de tige-debut) entre les deux phases
const ARC_PHASE = 0.7;  // part de la sortie consacrée à la phase gauche → droite
const ARC_PX = 220; // défilement (px) pendant lequel la tige sort du pot
const RETARD_FINE = 500; // retard de la tige fine sur la grosse (coordonnées du dessin)
const FONDU = 250;       // longueur du fondu au bout de la tige (coordonnées du dessin)
const IMG = {
  // Chaque tige = deux tiges entremêlées : la grosse et la fine (qui porte les boutons), qui pousse un peu après
  pot: '/studio/pot.webp',
  debut: { grosse: '/studio/tige-debut-grosse.webp', fine: '/studio/tige-debut-fine.webp' },
  a: { grosse: '/studio/tige-a-grosse.webp', fine: '/studio/tige-a-fine.webp' },
  b: { grosse: '/studio/tige-b-grosse.webp', fine: '/studio/tige-b-fine.webp' },
  roses: { a: '/studio/rose-gauche.webp', b: '/studio/rose-droite.webp' },
};

export default function BloomTimeline({ etapes: toutes = [], intro = '32vh' }) {
  const refCadre = useRef(null);
  const refIntro = useRef(null);
  const [etapePot, ...etapes] = toutes;
  const cotes = etapes.map((etape, i) => etape.cote ?? (i % 2 ? 'right' : 'left'));
  const geo = useMiseEnPage(refCadre, refIntro, etapes.length, cotes.join());
  const pousse = usePousse(geo);
  const ouvertes = useRosesOuvertes(geo, pousse.basFine);
  const surBrun = useCartesSurBrun(refCadre, geo); // la carte du pot, puis celles des étapes

  return (
    <div
      ref={refCadre}
      className={`bo-tl ${geo ? 'est-pret' : ''} ${geo?.etroit ? 'is-etroit' : ''}`}
      style={geo ? { height: geo.hauteur, '--bo-tl-x': `${geo.xCartes}px` } : undefined}
    >
      <div ref={refIntro} style={{ height: intro }} />
      {geo && <Plante geo={geo} pousse={pousse} ouvertes={ouvertes} />}
      {etapePot && <CartePot etape={etapePot} geo={geo} surBrun={surBrun[0]} />}
      {etapes.map((etape, i) => (
        <EtapeBanniere key={i} etape={etape} cote={cotes[i]} ouverte={i < ouvertes} haut={geo?.roses[i]?.y} surBrun={surBrun[i + 1]} />
      ))}
    </div>
  );
}

function Plante({ geo, pousse, ouvertes }) {
  return (
    <div className="bo-tl__plante" aria-hidden="true">
      {['grosse', 'fine'].map((couche) => (
        <Descente key={couche} couche={couche} geo={geo} decalages={pousse.decalages[couche]} />
      ))}
      <img className="bo-tl__img" src={IMG.pot} alt="" style={boite(ART.pot, geo)} />
      <motion.img className="bo-tl__img" src={IMG.debut.grosse} alt="" style={{ ...boite(ART.debut, geo), clipPath: pousse.clipArcGrosse }} />
      <motion.img className="bo-tl__img" src={IMG.debut.fine} alt="" style={{ ...boite(ART.debut, geo), clipPath: pousse.clipArcFine }} />
      {geo.roses.map((rose, i) => (
        <img loading="lazy" key={i} className={`bo-tl__rose ${i < ouvertes ? 'is-open' : ''}`} src={rose.img} alt=""
          style={{ left: rose.x, top: rose.y, width: ART.rose * geo.k, rotate: `${i % 2 ? 14 : -12}deg` }} />
      ))}
    </div>
  );
}

// Pousse sans redessiner : le cadre (bas calé sur le bout de la tige) monte de H − bas, la tige à l'intérieur redescend
// d'autant et ne bouge donc pas à l'écran. Seuls des déplacements changent ; le fondu du bout est un masque fixe du cadre.
function Descente({ couche, geo, decalages }) {
  return (
    <motion.div className="bo-tl__descente" style={{ height: geo.hauteurTige, y: decalages[0], '--fondu': `${FONDU * geo.k}px` }}>
      <motion.div className="bo-tl__tige" style={{ y: decalages[1] }}>
        {geo.segments.map((segment, i) => (
          <img loading="lazy" key={i} className="bo-tl__img" src={IMG[segment.type][couche]} alt=""
            style={boite({ x: ART.seg.x, y: segment.haut, w: ART.seg.w, h: ART.seg.h }, geo)} />
        ))}
      </motion.div>
    </motion.div>
  );
}

function boite(dessin, geo) {
  return { left: geo.X(dessin.x), top: geo.Y(dessin.y), width: dessin.w * geo.k, height: dessin.h * geo.k };
}

function CartePot({ etape, geo, surBrun }) {
  return (
    <article className={`bo-tl__card bo-tl__card--pot bo-tl__card--banniere${surBrun ? ' sur-brun' : ''}`} style={styleCartePot(geo)}>
      <ContenuBanniere etape={etape} />
    </article>
  );
}

// carte du pot : un peu au-dessus du milieu du pot (visible dès l'arrivée)
function styleCartePot(geo) {
  const milieu = geo ? geo.Y(ART.pot.y + ART.pot.h / 2) - 50 : 0;

  if (!geo) {
    return undefined;
  }
  if (geo.etroit) {
    return { top: milieu };
  }
  return { top: milieu, right: `calc(100% - ${geo.X(ART.pot.x) - 24}px)`, maxWidth: geo.X(ART.pot.x) - 48 };
}

function EtapeBanniere({ etape, cote, ouverte, haut, surBrun }) {
  return (
    <div className={`bo-tl__item is-${cote} ${ouverte ? 'is-open' : ''}`} style={{ top: haut }}>
      <article className={`bo-tl__card bo-tl__card--banniere${surBrun ? ' sur-brun' : ''}`}>
        <ContenuBanniere etape={etape} />
      </article>
    </div>
  );
}

// bannière du studio en trois morceaux (public/studio/banniere-*.svg) : le milieu s'étire selon le texte
function ContenuBanniere({ etape }) {
  return (
    <>
      <div className="bo-tl__fond" aria-hidden="true"><i /><i /><i /></div>
      <Carte etape={etape} />
      <span className="bo-tl__pied" aria-hidden="true" />
    </>
  );
}

function Carte({ etape }) {
  return (
    <>
      <div className="bo-tl__date">{etape.date}</div>
      {etape.title && <h3>{etape.title}</h3>}
      {etape.image && <img loading="lazy" src={etape.image} alt="" />}
      {etape.text && <p>{etape.text}</p>}
    </>
  );
}

// Sur une bande brune du fond (StudioHistoire), la bannière sombre se fond dans le décor : ces cartes prennent la claire.
// Remesuré à chaque mise en page : la hauteur des bandes suit celle de la page.
function useCartesSurBrun(refCadre, geo) {
  const [surBrun, setSurBrun] = useState([]);

  useEffect(() => {
    const mettreAJour = () => setSurBrun(cartesSurBrun(refCadre.current));

    if (geo) {
      mettreAJour();
    }
  }, [refCadre, geo]);
  return surBrun;
}

// Bande visible derrière le milieu de chaque carte : la dernière commencée (chacune recouvre la précédente),
// en comptant sa ronce du haut (marge négative) à moitié
function cartesSurBrun(cadre) {
  const bandes = [...document.querySelectorAll('.histoire__bande')];
  const ronce = bandes.length ? -parseFloat(getComputedStyle(bandes[0]).marginBottom) : 0;
  const hauts = bandes.map((bande) => bande.getBoundingClientRect().top + ronce / 2);

  return [...cadre.querySelectorAll('.bo-tl__card--banniere')].map((carte) => {
    const place = carte.getBoundingClientRect();
    const indice = hauts.findLastIndex((haut) => haut <= place.top + place.height / 2);

    return indice >= 0 && bandes[indice].classList.contains('histoire__bande--brun');
  });
}

function useMiseEnPage(refCadre, refIntro, nbEtapes, cleCotes) {
  const [geo, setGeo] = useState(null);

  useEffect(() => {
    const mettreAJour = () => mesurer(refCadre.current, refIntro.current, nbEtapes, cleCotes.split(','), setGeo);
    const observateur = new ResizeObserver(mettreAJour);

    mettreAJour();
    observateur.observe(refCadre.current);
    // hauteur des cartes (police chargée, texte)
    refCadre.current.querySelectorAll('.bo-tl__item .bo-tl__card--banniere').forEach((carte) => observateur.observe(carte));
    return () => observateur.disconnect();
  }, [refCadre, refIntro, nbEtapes, cleCotes]);
  return geo;
}

// Place entre le bas de la frise et le bas de la page (sans jamais allonger la page).
// Hauteur du body et pas scrollHeight : scrollHeight compte la tige déjà posée, qui dépasse ; si la frise
// raccourcit (cartes recalculées en mise en page étroite), la tige gardait son ancienne longueur, sous le footer.
function mesurer(cadre, intro, nbEtapes, cotes, setGeo) {
  if (!cadre || !intro) {
    return; // page quittée (navigation) : rien à recalculer
  }
  const cartes = [...cadre.querySelectorAll('.bo-tl__item .bo-tl__card--banniere')];
  const args = [cadre.clientWidth, intro.offsetHeight, nbEtapes, cotes, Math.max(0, ...cartes.map((c) => c.offsetHeight))];
  const finPage = document.body.offsetHeight;
  const haut = cadre.getBoundingClientRect().top + window.scrollY; // haut de la frise dans la page : mesuré ici, pas à chaque image
  const basFrise = haut + calculer(...args).hauteur;

  setGeo({ ...calculer(...args, Math.max(0, finPage - basFrise - 2)), haut });
}

// Mise en page selon la largeur : échelle des dessins, position de la tige, segments par étape.
// hauteurCarte : la plus haute des cartes (écran étroit : toutes les cartes sont dans la même colonne).
function calculer(largeur, introPx, nbEtapes, cotes, hauteurCarte = 0, suitePx = 0) {
  const etroit = largeur < 1100;
  const k = etroit ? (largeur < 600 ? 0.075 : 0.11) : 0.2;
  // segments entre deux étapes (téléphone : cartes plus hautes, plus de tige ; davantage si une carte est très longue)
  const parEtape = etroit ? Math.max(4, Math.ceil((hauteurCarte + 32) / (ART.seg.periode * k))) : 2;
  const axeX = etroit ? (ART.axe - ART.pot.x) * k + 10 : largeur / 2; // étroit : le pot entier, collé au bord gauche
  const X = (ax) => axeX + (ax - ART.axe) * k;
  const Y = (ay) => introPx + (ay - ART.haut) * k;
  // Après la dernière étape, la tige continue jusqu'en bas de la page (derrière l'arche, la section Communauté et le footer)
  const nbSuite = Math.ceil(suitePx / (ART.seg.periode * k)) + 1;
  const { segments, roses, nbSeg } = placerSegments(nbEtapes, parEtape, nbSuite, cotes, X, Y);
  const basArt = ART.seg.haut + (nbSeg - 1) * ART.seg.periode + ART.seg.h;

  return {
    k, etroit, X, Y, segments, roses,
    // pousse : défilement de la sortie du pot, pointe (part de l'écran), vitesse de rattrapage. Téléphone : plus doux
    arcPx: etroit ? 320 : ARC_PX, pointe: etroit ? 0.8 : 0.95, rattrapage: etroit ? 2 : 3.5,
    hauteur: Y(basArt) + 80,
    hauteurTige: Y(basArt) + 80 + suitePx,
    xCartes: X(ART.bordDroit) + 12,
  };
}

// Segments : l'étape i fleurit sur le dernier de ses segments ; son côté choisit le dessin (bouton à droite → b, à gauche → a).
// Après les étapes, nbSuite segments de plus, sans rose.
function placerSegments(nbEtapes, parEtape, nbSuite, cotes, X, Y) {
  const nbSeg = Math.max(1, nbEtapes * parEtape);
  const segments = [];
  const roses = [];

  for (let s = 0; s < nbSeg + nbSuite; s++) {
    const etape = s < nbSeg && s % parEtape === parEtape - 1 ? (s - (parEtape - 1)) / parEtape : -1;
    const type = etape >= 0 ? (cotes[etape] === 'right' ? 'b' : 'a') : (s % 2 ? 'b' : 'a');
    const haut = ART.seg.haut + s * ART.seg.periode;
    const bouton = ART.roses[type];

    segments.push({ type, haut });
    if (etape >= 0) {
      roses.push({ art: haut + bouton.dy, x: X(bouton.x), y: Y(haut + bouton.dy), img: IMG.roses[type] });
    }
  }
  return { segments, roses, nbSeg };
}

// Pousse au défilement (valeurs motion : pas de rendu React à chaque image).
// Chaque tige suit un seul trajet (arc qui sort du pot, puis descente) ; la fine refait le même trajet RETARD_FINE plus tard,
// pour que ses deux morceaux restent toujours raccordés.
function usePousse(geo) {
  const reduit = useReducedMotion();
  const { scrollY } = useScroll();
  const retard = geo ? RETARD_FINE * geo.k : 0;
  const arcPx = geo?.arcPx ?? ARC_PX;
  const sortie = (y) => (reduit ? 1 : Math.min(1, Math.max(0, y / arcPx)));
  const descente = (y) => calculerDescente(geo, reduit, arcPx, y);
  const clipArcGrosse = useTransform(scrollY, (y) => clipArc(sortie(y)));
  const clipArcFine = useTransform(scrollY, (y) => clipArc(sortie(y - retard)));
  const bas = useTransform(() => descente(scrollY.get()));
  const basFine = useTransform(() => descente(scrollY.get() - retard));
  const H = geo?.hauteurTige ?? 0;
  const decalages = {
    grosse: [useTransform(bas, (b) => b - H), useTransform(bas, (b) => H - b)],
    fine: [useTransform(basFine, (b) => b - H), useTransform(basFine, (b) => H - b)],
  };

  return { clipArcGrosse, clipArcFine, decalages, basFine };
}

function clipArc(t) {
  const u = t / ARC_PHASE;
  const v = (t - ARC_PHASE) / (1 - ARC_PHASE);

  if (t < ARC_PHASE) {
    return `inset(0 ${(1 - u) * 100}% ${(1 - ARC_COUPE) * 100}% 0)`;
  }
  return `inset(0 0 ${(1 - ARC_COUPE) * (1 - v) * 100}% 0)`;
}

// 2) descente : part du bas de l'arc et rattrape la pointe (bas de l'écran).
function calculerDescente(geo, reduit, arcPx, y) {
  if (!geo) {
    return 0;
  }
  if (reduit) {
    return geo.hauteurTige;
  }
  if (y < arcPx) {
    return 0;
  }
  const pointe = window.innerHeight * geo.pointe - geo.haut + y;

  return Math.max(0, Math.min(pointe, geo.Y(ART.finDebut) + (y - arcPx) * geo.rattrapage, geo.hauteurTige));
}

// Roses : elles éclosent sur les boutons, qui sont sur la tige fine : celles que son bout a dépassées
function useRosesOuvertes(geo, basFine) {
  const [ouvertes, setOuvertes] = useState(0);

  useEffect(() => {
    const mettreAJour = (b) => setOuvertes(geo.roses.filter((rose) => rose.art <= ART.haut + (b - geo.Y(ART.haut)) / geo.k).length);

    if (!geo) {
      return undefined;
    }
    mettreAJour(basFine.get());
    return basFine.on('change', mettreAJour);
  }, [geo, basFine]);
  return ouvertes;
}
