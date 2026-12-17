import RingDivider from '../accueil/RingDivider';
import CommunauteSection from '../accueil/CommunauteSection';
import Apparitions from '../commun/Apparitions';
import { masqueRonces } from '../accueil/SeparateurRonces';
import AProposJeu from './AProposJeu';
import CharacterCarousel from './CharacterCarousel';
import GameHero from './GameHero';
import './dawnfall-page.css';

// Haut en ronce des personnages : la section remonte sur le bas de « Histoire » (et coupe Michael)
const RONCE_PERSOS = masqueRonces({ ligne: [[0, 40], [760, 14], [1440, 32]], graine: 12 });

/**
 * Page Jeux (DawnFall, en préparation) : hero DawnFall (GameHero.jsx : bannière, logo et premiers plans en parallaxe),
 * puis la section « Histoire » (AProposJeu.jsx), le carrousel des personnages (CharacterCarousel.jsx), l'arche noire et la section Communauté avant le footer (comme la page Studio).
 */
export default function DawnfallPage() {
  return (
    <main className="df-page">
      <GameHero />
      <AProposJeu />
      <div className="df-page__persos" style={{ '--masque-ronces': RONCE_PERSOS }}>
        <CharacterCarousel />
      </div>
      <RingDivider className="df-page__arche" />
      <CommunauteSection />
      <Apparitions />
    </main>
  );
}
