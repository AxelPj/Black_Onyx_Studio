import BloomTimeline from './BloomTimeline';
import etapes from '@/data/histoire-studio.json';

/**
 * Page « Notre histoire » du studio : titre + frise chronologique qui pousse depuis le pot.
 * Les étapes sont dans data/histoire-studio.json (la 1re est celle du pot). Champs d'une étape :
 *   date, title, text (facultatif), side: 'left' | 'right' (facultatif, sinon alternance),
 *   image (facultatif), author (facultatif, signature sous le texte)
 */
export default function StudioHistoire() {
  return (
    <main className="histoire">
      <header className="histoire__entete">
        <h1 className="histoire__titre">Notre <span>histoire</span></h1>
      </header>
      <BloomTimeline events={etapes} intro="32vh" /* espace avant le pot : plus petit = pot plus haut */ />
    </main>
  );
}
