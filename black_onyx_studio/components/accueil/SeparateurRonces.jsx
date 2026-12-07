import { separateurRonces } from './ronces';

/**
 * Séparateur entre deux sections : la couleur de la section voisine déborde dans celle-ci,
 * bordée par une ronce épineuse, posée en biais.
 * À placer dans une section en position: relative (et overflow: hidden).
 *
 * Props
 *   position  'haut' (la couleur descend depuis le haut) | 'bas' (elle monte depuis le bas)
 *   couleur   couleur de la section voisine
 *   ligne     points [x, y] (x de 0 à 1440, y = distance au bord) que suit la ronce :
 *             y différents = ronce en biais ; un point au milieu = un coude
 *   graine    change-la pour tirer une autre forme de ronce
 *   hauteur   hauteur du dessin pour 1440 de large (130 par défaut) ; doit dépasser le y le plus grand de `ligne`
 *   degrade   (optionnel) [[position 0–1, couleur], …] : dégradé de gauche à droite à la place de la couleur unie,
 *             pour continuer le bas d'une section en dégradé (ex. le fond du hero)
 */
export default function SeparateurRonces({
  position = 'haut',
  couleur = '#d3a068',
  ligne = [[0, 22], [1440, 60]],
  graine = 1,
  degrade = null,
  hauteur = 130,
  className = '',
}) {
  const { fond, chemins } = separateurRonces({ ligne, graine });
  const idDegrade = `separateur-degrade-${graine}`;
  return (
    <div
      className={`separateur-ronces separateur-ronces--${position} ${className}`}
      style={{ '--hauteur-separateur': hauteur }}
      aria-hidden="true"
    >
      <svg viewBox={`0 0 1440 ${hauteur}`} preserveAspectRatio="xMidYMin slice" fill={degrade ? `url(#${idDegrade})` : couleur}>
        {degrade && (
          <defs>
            <linearGradient id={idDegrade} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1440" y2="0">
              {degrade.map(([pos, c]) => <stop key={pos} offset={pos} stopColor={c} />)}
            </linearGradient>
          </defs>
        )}
        <path d={fond} />
        {chemins.map((d, i) => <path key={i} d={d} />)}
      </svg>
    </div>
  );
}

/**
 * Même ronce, en masque CSS (url de SVG) pour le haut d'une section qui remonte sous la précédente :
 * opaque sous la ronce et dans la ronce, transparent au-dessus. La section garde ainsi son propre fond
 * (ex. la bannière DawnFall) jusque dans les épines. Le bord des deux sections est en bas du dessin.
 */
export function masqueRonces({ ligne, graine = 1, hauteur = 130 }) {
  const { fond, chemins } = separateurRonces({ ligne, graine });
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1440 ${hauteur}' preserveAspectRatio='xMidYMax slice'>`
    + `<g transform='translate(0 ${hauteur}) scale(1 -1)'>${[fond, ...chemins].map((d) => `<path d='${d}'/>`).join('')}</g></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}
