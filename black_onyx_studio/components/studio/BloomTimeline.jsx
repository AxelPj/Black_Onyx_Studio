'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import './BloomTimeline.css';

// La tige sort du pot, part en arc vers la droite (tige-debut) puis descend la page en enchaînant des bouts de tige
// (tige-a : bouton à gauche, rose à droite ; tige-b : l'inverse). À chaque étape une rose s'ouvre du côté de sa carte
// et la bannière se déroule ; quand tu remontes, tout se replie.
// events[0] c'est le pot, affiché direct. intro = l'espace avant le haut de la tige.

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
function clipArc(t) {
  if (t < ARC_PHASE) {
    const u = t / ARC_PHASE;
    return `inset(0 ${(1 - u) * 100}% ${(1 - ARC_COUPE) * 100}% 0)`;
  }
  const v = (t - ARC_PHASE) / (1 - ARC_PHASE);
  return `inset(0 0 ${(1 - ARC_COUPE) * (1 - v) * 100}% 0)`;
}
const ARC_PX = 220; // défilement (px) pendant lequel la tige sort du pot
const RETARD_FINE = 500; // retard de la tige fine sur la grosse (coordonnées du dessin)
const FONDU = 250;       // longueur du fondu au bout de la tige (coordonnées du dessin)
const IMG = {
  // Chaque tige = deux tiges entremêlées : la grosse et la fine (qui porte les boutons), qui pousse un peu après
  pot: '/studio/pot.webp',
  debut: { grosse: '/studio/tige-debut-grosse.webp', fine: '/studio/tige-debut-fine.webp' },
  a: { grosse: '/studio/tige-a-grosse.webp', fine: '/studio/tige-a-fine.webp' },
  b: { grosse: '/studio/tige-b-grosse.webp', fine: '/studio/tige-b-fine.webp' },
  roses: { a: '/studio/rose-gauche.webp', b: '/studio/rose-droite.webp' }, // Rose_left / Rose_right : rose de gauche ou de droite de la tige
};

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

  // Segments : l'étape i fleurit sur le dernier de ses segments ; son côté choisit le dessin (bouton à droite → b, à gauche → a)
  const nbSeg = Math.max(1, nbEtapes * parEtape);
  // Après la dernière étape, la tige continue jusqu'en bas de la page (derrière l'arche, la section Communauté et le footer)
  const nbSuite = Math.ceil(suitePx / (ART.seg.periode * k)) + 1;
  const segments = [];
  const roses = [];
  for (let s = 0; s < nbSeg + nbSuite; s++) {
    if (s >= nbSeg) { segments.push({ type: s % 2 ? 'b' : 'a', haut: ART.seg.haut + s * ART.seg.periode }); continue; }
    const etape = s % parEtape === parEtape - 1 ? (s - (parEtape - 1)) / parEtape : -1;
    const type = etape >= 0 ? (cotes[etape] === 'right' ? 'b' : 'a') : (s % 2 ? 'b' : 'a');
    const haut = ART.seg.haut + s * ART.seg.periode;
    segments.push({ type, haut });
    if (etape >= 0) {
      const r = ART.roses[type];
      roses.push({ art: haut + r.dy, x: X(r.x), y: Y(haut + r.dy), img: IMG.roses[type] });
    }
  }
  const basArt = ART.seg.haut + (nbSeg - 1) * ART.seg.periode + ART.seg.h;
  return {
    k, etroit, X, Y, segments, roses,
    // pousse : défilement de la sortie du pot, pointe (part de l'écran), vitesse de rattrapage. Téléphone : plus doux
    arcPx: etroit ? 320 : ARC_PX, pointe: etroit ? 0.8 : 0.95, rattrapage: etroit ? 2 : 3.5,
    hauteur: Y(basArt) + 80,
    hauteurTige: Y(basArt) + 80 + suitePx, // la tige déborde de la frise jusqu'en bas de la page
    xCartes: X(ART.bordDroit) + 12, // mode étroit : début des cartes, à droite des roses
  };
}

export default function BloomTimeline({ events: all = [], intro = '32vh' }) {
  const wrap = useRef(null);
  const introRef = useRef(null);
  const [geo, setGeo] = useState(null);
  const [ouvertes, setOuvertes] = useState(0); // roses (et bannières) ouvertes
  const [potEvent, ...events] = all;
  const sides = events.map((e, i) => e.side ?? (i % 2 ? 'right' : 'left'));
  const cleCotes = sides.join(); // dépendance stable de l'effet

  // Mise en page (au chargement et quand la largeur change)
  useEffect(() => {
    const cotes = cleCotes.split(',');
    const maj = () => {
      const el = wrap.current;
      if (!el || !introRef.current) return; // page quittée (navigation) : rien à recalculer
      const hauteurCarte = Math.max(0, ...[...el.querySelectorAll('.bo-tl__card--banniere')].map((c) => c.offsetHeight));
      const args = [el.clientWidth, introRef.current.offsetHeight, events.length, cotes, hauteurCarte];
      // place entre le bas de la frise et le bas de la page (sans jamais allonger la page).
      // Hauteur du body et pas scrollHeight : scrollHeight compte la tige déjà posée, qui dépasse ; si la frise
      // raccourcit (cartes recalculées en mise en page étroite), la tige gardait son ancienne longueur, sous le footer.
      const finPage = document.body.offsetHeight;
      const haut = el.getBoundingClientRect().top + window.scrollY; // haut de la frise dans la page : mesuré ici, pas à chaque image
      const basFrise = haut + calculer(...args).hauteur;
      setGeo({ ...calculer(...args, Math.max(0, finPage - basFrise - 2)), haut });
    };
    maj();
    const ro = new ResizeObserver(maj);
    ro.observe(wrap.current);
    wrap.current.querySelectorAll('.bo-tl__card--banniere').forEach((c) => ro.observe(c)); // hauteur des cartes (police chargée, texte)
    return () => ro.disconnect();
  }, [events.length, cleCotes]);

  // Pousse au défilement (valeurs motion : pas de rendu React à chaque image).
  // Chaque tige suit un seul trajet (arc qui sort du pot, puis descente) ; la fine refait le même trajet RETARD_FINE plus tard,
  // pour que ses deux morceaux restent toujours raccordés.
  const reduit = useReducedMotion();
  const { scrollY } = useScroll();
  const retard = geo ? RETARD_FINE * geo.k : 0; // en px de défilement, proportionnel à la taille de la liane
  const arcPx = geo?.arcPx ?? ARC_PX;
  const sortie = (y) => (reduit ? 1 : Math.min(1, Math.max(0, y / arcPx))); // 1) arc
  const descente = (y) => { // 2) descente : part du bas de l'arc et rattrape la pointe (bas de l'écran)
    if (!geo) return 0;
    if (reduit) return geo.hauteurTige;
    if (y < arcPx) return 0;
    const pointe = window.innerHeight * geo.pointe - geo.haut + y; // y : défilement (moins le retard pour la tige fine)
    return Math.max(0, Math.min(pointe, geo.Y(ART.finDebut) + (y - arcPx) * geo.rattrapage, geo.hauteurTige));
  };
  const clipArcGrosse = useTransform(scrollY, (y) => clipArc(sortie(y)));
  const clipArcFine = useTransform(scrollY, (y) => clipArc(sortie(y - retard)));
  const bas = useTransform(() => descente(scrollY.get()));
  const basFine = useTransform(() => descente(scrollY.get() - retard));
  // Pousse sans redessiner : le cadre (bas calé sur le bout de la tige) monte de H − bas, la tige à l'intérieur redescend
  // d'autant et ne bouge donc pas à l'écran. Seuls des déplacements changent ; le fondu du bout est un masque fixe du cadre.
  // (Avant : un masque en dégradé recalculé à chaque image, qui faisait redessiner deux calques hauts comme la page.)
  const H = geo?.hauteurTige ?? 0;
  const decalages = {
    grosse: [useTransform(bas, (b) => b - H), useTransform(bas, (b) => H - b)],
    fine: [useTransform(basFine, (b) => b - H), useTransform(basFine, (b) => H - b)],
  };

  // Roses : elles éclosent sur les boutons, qui sont sur la tige fine : celles que son bout a dépassées
  useEffect(() => {
    if (!geo) return undefined;
    const maj = (b) => setOuvertes(geo.roses.filter((r) => r.art <= ART.haut + (b - geo.Y(ART.haut)) / geo.k).length);
    maj(basFine.get());
    return basFine.on('change', maj);
  }, [geo, basFine]);

  const g = geo;
  const boite = (b) => g && ({ left: g.X(b.x), top: g.Y(b.y), width: b.w * g.k, height: b.h * g.k });
  const potMilieu = g && g.Y(ART.pot.y + ART.pot.h / 2) - 50; // carte du pot : un peu au-dessus du milieu du pot (visible dès l'arrivée)

  return (
    <div
      ref={wrap}
      className={`bo-tl ${g ? 'est-pret' : ''} ${g?.etroit ? 'is-etroit' : ''}`}
      style={g ? { height: g.hauteur, '--bo-tl-x': `${g.xCartes}px` } : undefined}
    >
      <div ref={introRef} style={{ height: intro }} />
      {g && (
        <div className="bo-tl__plante" aria-hidden="true">
          {/* descente (grosse, puis la fine en retard), puis le pot, puis l'arc qui sort du pot */}
          {['grosse', 'fine'].map((couche) => (
            <motion.div key={couche} className="bo-tl__descente" style={{ height: g.hauteurTige, y: decalages[couche][0], '--fondu': `${FONDU * g.k}px` }}>
              <motion.div className="bo-tl__tige" style={{ y: decalages[couche][1] }}>
                {g.segments.map((sg, i) => (
                  <img loading="lazy" key={i} className="bo-tl__img" src={IMG[sg.type][couche]} alt=""
                    style={boite({ x: ART.seg.x, y: sg.haut, w: ART.seg.w, h: ART.seg.h })} />
                ))}
              </motion.div>
            </motion.div>
          ))}
          <img className="bo-tl__img" src={IMG.pot} alt="" style={boite(ART.pot)} />
          <motion.img className="bo-tl__img" src={IMG.debut.grosse} alt="" style={{ ...boite(ART.debut), clipPath: clipArcGrosse }} />
          <motion.img className="bo-tl__img" src={IMG.debut.fine} alt="" style={{ ...boite(ART.debut), clipPath: clipArcFine }} />
          {g.roses.map((r, i) => (
            <img loading="lazy" key={i} className={`bo-tl__rose ${i < ouvertes ? 'is-open' : ''}`} src={r.img} alt=""
              style={{ left: r.x, top: r.y, width: ART.rose * g.k, rotate: `${i % 2 ? 14 : -12}deg` }} />
          ))}
        </div>
      )}
      {potEvent && (
        <article
          className="bo-tl__card bo-tl__card--pot"
          style={g ? (g.etroit
            ? { top: potMilieu }
            : { top: potMilieu, right: `calc(100% - ${g.X(ART.pot.x) - 24}px)`, maxWidth: g.X(ART.pot.x) - 48 }) : undefined}
        >
          <Carte etape={potEvent} />
          {potEvent.author && <div className="bo-tl__author">— {potEvent.author}</div>}
        </article>
      )}
      {events.map((ev, i) => (
        <div key={i} className={`bo-tl__item is-${sides[i]} ${i < ouvertes ? 'is-open' : ''}`}
          style={g ? { top: g.roses[i]?.y } : undefined}>
          <article className="bo-tl__card bo-tl__card--banniere">
            {/* bannière du studio en trois morceaux (public/studio/banniere-*.svg) : le milieu s'étire selon le texte */}
            <div className="bo-tl__fond" aria-hidden="true"><i /><i /><i /></div>
            <Carte etape={ev} />
            <span className="bo-tl__pied" aria-hidden="true" />
          </article>
        </div>
      ))}
    </div>
  );
}

function Carte({ etape }) {
  return (
    <>
      <div className="bo-tl__date">{etape.date}</div>
      <h3>{etape.title}</h3>
      {etape.image && <img loading="lazy" src={etape.image} alt="" />}
      {etape.text && <p>{etape.text}</p>}
    </>
  );
}
