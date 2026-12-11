// La police Chakra Petch est chargée dans app/layout.tsx (utilisée aussi par le footer).
import './accueil.css';

import HeroIntro from './HeroIntro';
import StudioSection from './StudioSection';
import BandeReseaux from './BandeReseaux';
import DawnfallSection from './DawnfallSection';
import CommunauteSection from './CommunauteSection';
import Apparitions from '../commun/Apparitions';

/** Page d'accueil complète (le footer est ajouté par app/layout.tsx, sur toutes les pages). */
export default function Accueil() {
  return (
    <main className="page-accueil">
      <HeroIntro />
      <StudioSection />
      <BandeReseaux />
      <DawnfallSection />
      <CommunauteSection />
      <Apparitions />
    </main>
  );
}
