import BloomTimeline from './BloomTimeline';
import SeparateurRonces from '../accueil/SeparateurRonces';
import { separateurRonces } from '../accueil/ronces';
import etapes from '@/data/histoire-studio.json';

/**
 * Page « Notre histoire » du studio : titre + frise chronologique qui pousse depuis le pot.
 * Les étapes sont dans data/histoire-studio.json (la 1re est celle du pot). Champs d'une étape :
 *   date, title, text (facultatif), side: 'left' | 'right' (facultatif, sinon alternance),
 *   image (facultatif), author (facultatif, signature sous le texte)
 */
// Fond de la page : bandes brun / beige empilées, séparées en diagonale par une ronce (comme l'accueil).
// Nombre impair (≈ une bande pour deux étapes) : la 1re (titre, pot) et la dernière (au-dessus du footer) sont brunes.
const NB_BANDES = Math.max(3, 2 * Math.floor(etapes.length / 4) + 1);
const BRUN = '#3a2f26'; // = --couleur-brun
const LIGNES = [[[0, 16], [1440, 200]], [[0, 200], [1440, 16]]]; // biais alterné d'une coupure à l'autre

// Beige → brun : la bande beige descend sous la bande brune, qui est découpée en forme de ronce (masque) :
// la ronce beige est donc la même texture parchemin que sa bande, sans coupure.
// Masque : la forme de la ronce (même cadrage que le SVG de SeparateurRonces : 1440 × 240, slice, en haut),
// retirée d'un fond opaque en CSS (mask-composite) : la bande brune est transparente dans la ronce.
function masqueDecoupe(ligne, graine) {
  const { fond, chemins } = separateurRonces({ ligne, graine });
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1440 240' preserveAspectRatio='xMidYMin slice'>`
    + [fond, ...chemins].map((d) => `<path d='${d}'/>`).join('') + `</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

export default function StudioHistoire() {
  return (
    <main className="histoire">
      <div className="histoire__fond" aria-hidden="true">
        {Array.from({ length: NB_BANDES }, (_, i) => (
          <div
            key={i}
            className={`histoire__bande histoire__bande--${i % 2 ? 'beige' : 'brun'} ${i > 0 && i % 2 === 0 ? 'histoire__bande--decoupee' : ''}`}
            style={i > 0 && i % 2 === 0 ? { '--masque-ronce': masqueDecoupe(LIGNES[i % 2], i + 4) } : undefined}
          >
            {i % 2 === 1 && (
              /* brun → beige : la ronce brune (couleur unie) déborde sur le beige */
              <SeparateurRonces position="haut" couleur={BRUN} ligne={LIGNES[i % 2]} hauteur={240} graine={i + 4} />
            )}
          </div>
        ))}
      </div>
      <header className="histoire__entete">
        <h1 className="histoire__titre">Notre <span>histoire</span></h1>
      </header>
      <BloomTimeline events={etapes} intro="32vh" /* espace avant le pot : plus petit = pot plus haut */ />
    </main>
  );
}
