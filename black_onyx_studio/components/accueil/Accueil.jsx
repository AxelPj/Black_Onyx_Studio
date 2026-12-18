// Polices : app/globals.css (titres Helvers, textes Volkhov) ; Chakra Petch (boutons) chargée dans app/layout.tsx.
import './accueil.css';

import HeroIntro from './HeroIntro';
import StudioSection from './StudioSection';
import DawnfallSection from './DawnfallSection';
import CommunauteSection from './CommunauteSection';
import Apparitions from '../commun/Apparitions';

export default function Accueil() {
  return (
    <main className="page-accueil">
      <HeroIntro />
      <StudioSection />
      <DawnfallSection />
      <CommunauteSection />
      <Apparitions />
    </main>
  );
}
