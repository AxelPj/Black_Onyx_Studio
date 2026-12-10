import BloomTimeline from './BloomTimeline';
import SeparateurRonces from '../accueil/SeparateurRonces';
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
const BEIGE = '#d9c0a5'; // = --couleur-parchemin

export default function StudioHistoire() {
  return (
    <main className="histoire">
      <div className="histoire__fond" aria-hidden="true">
        {Array.from({ length: NB_BANDES }, (_, i) => (
          <div key={i} className={`histoire__bande histoire__bande--${i % 2 ? 'beige' : 'brun'}`}>
            {i > 0 && (
              <SeparateurRonces
                position="haut"
                couleur={i % 2 ? BRUN : BEIGE /* couleur de la bande du dessus, qui déborde en biais */}
                ligne={i % 2 ? [[0, 16], [1440, 200]] : [[0, 200], [1440, 16]] /* biais alterné */}
                hauteur={240}
                graine={i + 4}
              />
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
