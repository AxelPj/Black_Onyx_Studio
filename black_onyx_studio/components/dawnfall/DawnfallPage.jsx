import RingDivider from '../accueil/RingDivider';
import CommunauteSection from '../accueil/CommunauteSection';
import Apparitions from '../commun/Apparitions';
import AProposJeu from './AProposJeu';
import GameHero from './GameHero';
import './dawnfall-page.css';

/**
 * Page Jeux (DawnFall, en préparation) : hero DawnFall (GameHero.jsx : bannière, logo et premiers plans en parallaxe),
 * puis la section « À propos » (AProposJeu.jsx), l'arche noire et la section Communauté avant le footer (comme la page Studio).
 */
export default function DawnfallPage() {
  return (
    <main className="df-page">
      <GameHero />
      <AProposJeu />
      <RingDivider className="df-page__arche" />
      <CommunauteSection />
      <Apparitions />
    </main>
  );
}
