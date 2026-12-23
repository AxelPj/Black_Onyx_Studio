import { separateurRonces } from './ronces';

// À mettre dans une section en position: relative + overflow: hidden.
// ligne : les points [x, y] que suit la ronce (x de 0 à 1440, y = distance au bord). Des y différents = ronce en biais,
// un point au milieu = un coude. graine : change-la pour avoir une autre ronce.
// hauteur : doit être plus grande que le plus grand y de ligne, sinon la ronce est coupée.
// degrade : [[0–1, couleur], …] à la place de la couleur unie, pour continuer une section en dégradé (le bas du hero).
export default function SeparateurRonces({
  position = 'haut', couleur = '#d3a068', ligne = [[0, 22], [1440, 60]], graine = 1, degrade = null, hauteur = 130, className = '',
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
              {degrade.map(([position, teinte]) => <stop key={position} offset={position} stopColor={teinte} />)}
            </linearGradient>
          </defs>
        )}
        <path d={fond} />
        {chemins.map((d, i) => <path key={i} d={d} />)}
      </svg>
    </div>
  );
}

// La même ronce mais en masque CSS, pour une section qui remonte sous la précédente : comme ça elle garde
// son propre fond (ex. la bannière DawnFall) jusque dans les épines. Le bord des deux sections est en bas du dessin.
export function masqueRonces({ ligne, graine = 1, hauteur = 130 }) {
  const { fond, chemins } = separateurRonces({ ligne, graine });
  const chemin = [fond, ...chemins].map((d) => `<path d='${d}'/>`).join('');
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1440 ${hauteur}' preserveAspectRatio='xMidYMax slice'>`
    + `<g transform='translate(0 ${hauteur}) scale(1 -1)'>${chemin}</g></svg>`;

  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}
