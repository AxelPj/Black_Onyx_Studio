import BloomTimeline from './BloomTimeline';
import RingDivider from '../accueil/RingDivider';
import CommunauteSection from '../accueil/CommunauteSection';
import Apparitions from '../commun/Apparitions';
import StudioHero from './StudioHero';
import { separateurRonces } from '../accueil/ronces';
import structure from '@/data/histoire-studio.json'; // côté de chaque étape (left / right) ; les textes sont dans les dictionnaires
import { textes } from '@/lib/i18n';

// Les textes des étapes sont dans les dicos (studio.etapes), le côté gauche / droite dans data/histoire-studio.json.
// La 1re étape c'est celle du pot.
// Fond de la page : bandes brun / beige empilées, séparées en diagonale par une ronce (comme l'accueil).
// Nombre impair (≈ une bande pour deux étapes) : la 1re (titre, pot) et la dernière (au-dessus du footer) sont brunes.
const NB_BANDES = Math.max(3, 2 * Math.floor(structure.length / 4) + 1);
const LIGNES = [[[0, 16], [1440, 200]], [[0, 200], [1440, 16]]]; // biais alterné d'une coupure à l'autre
// 1re bande : ronce presque à plat, qui mord juste le bas de la bannière (StudioHero) sans cacher les personnages
const LIGNE_HERO = [[0, 178], [700, 168], [1440, 186]];

// Chaque bande descend sous la suivante, qui est découpée en forme de ronce (masque) :
// la ronce a donc la même texture que sa bande (brun ou parchemin), sans coupure.
// Masque : la forme de la ronce (même cadrage que le SVG de SeparateurRonces : 1440 × 240, slice, en haut),
// retirée d'un fond opaque en CSS (mask-composite) : la bande brune est transparente dans la ronce.
function masqueDecoupe(ligne, graine) {
  const { fond, chemins } = separateurRonces({ ligne, graine });
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1440 240' preserveAspectRatio='xMidYMin slice'>`
    + [fond, ...chemins].map((d) => `<path d='${d}'/>`).join('') + `</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

export default function StudioHistoire({ lang = 'fr' }) {
  const t = textes(lang).studio;
  const etapes = t.etapes.map((e, i) => ({ ...e, side: structure[i]?.side }));
  return (
    <main className="histoire">
      {/* Bannière avant le fond en bandes dans le code : la 1re bande, peinte après, la recouvre avec sa ronce */}
      <StudioHero titre={t.titre} />
      <div className="histoire__fond" aria-hidden="true">
        {Array.from({ length: NB_BANDES }, (_, i) => (
          <div
            key={i}
            className={`histoire__bande histoire__bande--${i % 2 ? 'beige' : 'brun'} histoire__bande--decoupee`}
            style={{ '--masque-ronce': masqueDecoupe(i ? LIGNES[i % 2] : LIGNE_HERO, i + 4) }}
          />
        ))}
      </div>
      <BloomTimeline events={etapes} intro="var(--histoire-intro)" /* espace avant le haut de la tige (BloomTimeline.css) */ />
      {/* Arche noire et section Communauté de l'accueil : coupent la page avant le footer ; tout le bas est noir, sauf le bloc du footer */}
      <RingDivider className="histoire__arche" />
      <CommunauteSection />
      <Apparitions />
    </main>
  );
}
