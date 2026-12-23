const etoileCentre = '/accueil/anneau-etoile-centre.webp';

// Arche noire en haut du bas de page : un rectangle aux coins légèrement arrondis (comme les boutons), un peu
// en retrait des bords de l'écran, dessiné sur 1440 de large (il s'étire avec l'écran).
// H : hauteur de l'arche ; si tu la changes, mets à jour 175.5 dans .communaute__contenu (communaute.css).
const W = 1440;
const H = 175.5;
const RETRAIT = 56; // écart entre l'arche et les bords de l'écran
const R = 36;       // arrondi des coins du haut
const FORME = `M${RETRAIT} ${H + 1} V${R} Q${RETRAIT} 0 ${RETRAIT + R} 0 H${W - RETRAIT - R} Q${W - RETRAIT} 0 ${W - RETRAIT} ${R} V${H + 1} Z`;

// Traits clairs de part et d'autre de l'étoile du centre : droits, fins aux deux bouts, plus épais au milieu.
const Y_TRAITS = 42; // hauteur des traits et des étoiles (milieu)
const COULEUR_TRAITS = '#f2ece2';

function trait(x1, x2) {
  const milieu = (x1 + x2) / 2;

  return `M${x1} ${Y_TRAITS} Q${milieu} ${Y_TRAITS - 3.2} ${x2} ${Y_TRAITS} Q${milieu} ${Y_TRAITS + 3.2} ${x1} ${Y_TRAITS} Z`;
}

export default function RingDivider({ retourne = false, couleur = '#000', className = '' }) {
  return (
    <div className={`arche ${className}`} aria-hidden="true">
      <svg viewBox={`0 0 ${W} ${H}`} style={retourne ? { transform: 'scaleY(-1)' } : undefined}>
        <path d={FORME} fill={couleur} />
        <path d={trait(196, 652)} fill={COULEUR_TRAITS} />
        <path d={trait(788, 1244)} fill={COULEUR_TRAITS} />
        {/* étoiles droites : au centre (entre les traits) et, plus petites, au bout de chaque trait */}
        <image href={etoileCentre} x={W / 2 - 25.25} y={Y_TRAITS - 34.85} width="50.5" height="69.7" />
        <image href={etoileCentre} x={158 - 16} y={Y_TRAITS - 22} width="32" height="44" />
        <image href={etoileCentre} x={W - 158 - 16} y={Y_TRAITS - 22} width="32" height="44" />
      </svg>
    </div>
  );
}
