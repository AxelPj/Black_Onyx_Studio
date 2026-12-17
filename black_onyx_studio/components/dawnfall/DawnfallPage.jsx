import RingDivider from '../accueil/RingDivider';
import CommunauteSection from '../accueil/CommunauteSection';
import Apparitions from '../commun/Apparitions';
import { masqueRonces } from '../accueil/SeparateurRonces';
import AProposJeu from './AProposJeu';
import CharacterCarousel from './CharacterCarousel';
import GameHero from './GameHero';
import WishlistFinale from './WishlistFinale';
import './dawnfall-page.css';

// Haut en ronce des personnages : la section remonte sur le bas de « Histoire » (et coupe Michael)
const RONCE_PERSOS = masqueRonces({ ligne: [[0, 40], [760, 14], [1440, 32]], graine: 12 });

export default function DawnfallPage() {
  return (
    <main className="df-page">
      <GameHero />
      <AProposJeu />
      <div className="df-page__persos" style={{ '--masque-ronces': RONCE_PERSOS }}>
        <CharacterCarousel />
      </div>
      {/* Liens : remplacer les href par les vrais (Kickstarter, Steam) */}
      <WishlistFinale embleme="/dawnfall/embleme-soutiens.svg" />
      <RingDivider className="df-page__arche" />
      <CommunauteSection />
      <Apparitions />
    </main>
  );
}
