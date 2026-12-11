'use client';

import DawnfallVideos from './DawnfallVideos';
import RingDivider from './RingDivider';
import TexteEnLignes from '../commun/TexteEnLignes';
import { masqueRonces } from './SeparateurRonces';
import { jouerSon } from '../commun/son';

// Haut de la section découpé en ronce : elle remonte sous le bas du Studio, la bannière remplit la ronce jusqu'aux épines
const RONCE = masqueRonces({ ligne: [[0, 14], [540, 26], [1440, 46]], graine: 11 });

// Fond : boucle de 10,6 s tirée de Main_Menu_Animation_AfterEffect_v02 (2:01–2:13), fondu de 1,5 s au raccord
const menuVideo = '/dawnfall/dawnfall-menu-boucle.mp4';
// Illustration en bandeau derrière le logo (banner.png réduite à 2880 px de large)
const banner = '/dawnfall/banner.webp';
const logo = '/dawnfall/dawnfall-logo.webp';
// Proxima animée (WebP animé, 480 × 270 px natifs, fond transparent ; source : 7001_Proxima.gif réduit de ×5)
const boss = '/dawnfall/proxima.webp';
// Sons au clic : intro DawnFall (logo) et cri de Proxima
const sonLogo = '/audio/dawnfall-logo.m4a';
const sonProxima = '/audio/proxima.m4a';
// Le cri de Proxima est enregistré bien plus fort que les autres sons : joué à 30 % du volume
const VOLUME_PROXIMA = 0.3;

/**
 * Section 3 — DawnFall.
 * Fond : vidéo du menu teintée orangé. Logo centré en haut, texte à gauche,
 * extraits vidéo à droite (cadre tracé à la main, flèche « vidéo suivante »),
 * la géante derrière l'anneau noir qui fait la transition vers la section suivante.
 */
export default function DawnfallSection({
  pitch = "Un JRPG sombre où la folie divine se heurte à la résilience humaine. Traversez un monde en déclin et battez-vous pour quelque chose de bien plus grand.",
  meta = 'PC · 2031',
  primary = { label: 'Page en création', href: '#' },
  secondary = { label: 'Liste de souhaits', href: '#' },
}) {
  return (
    <div id="dawnfall" className="dawnfall" style={{ '--masque-ronces': RONCE }} /* ancre du bouton « Découvrir DawnFall » : le haut de la section (ronces comprises) */>
      <div className="dawnfall__fond" aria-hidden="true">
        <video src={menuVideo} autoPlay muted loop playsInline />
        <img className="dawnfall__banniere" src={banner} alt="" />
        <div className="dawnfall__teinte" />
        <div className="dawnfall__voile" />
        <div className="dawnfall__degrade" />
      </div>
      <button type="button" className="dawnfall__proxima apparition apparition--surgit" onClick={() => jouerSon(sonProxima, VOLUME_PROXIMA).catch(() => {})} aria-label="Écouter Proxima">
        <img className="pixel-net" src={boss} alt="" />
      </button>

      <section className="conteneur dawnfall__contenu" aria-labelledby="df-t">
        <h2 id="df-t" className="dawnfall__logo apparition">
          <button type="button" className="dawnfall__logo-bouton" onClick={() => jouerSon(sonLogo).catch(() => {})}>
            <img src={logo} alt="DawnFall — Flowers & Thorns" />
          </button>
        </h2>

        <div className="dawnfall__grille">
          <div className="dawnfall__texte">
            <TexteEnLignes className="dawnfall__pitch">{pitch}</TexteEnLignes>
            <div className="dawnfall__boutons apparition" style={{ '--delai': '450ms' }}>
              {/* Ruban (pas un bouton) : le site du jeu n'existe pas encore */}
              <p className="ruban">{primary.label}</p>
            </div>
          </div>
          <DawnfallVideos className="dawnfall__video apparition apparition--droite" />
        </div>
      </section>

      <RingDivider className="dawnfall__arche" />
    </div>
  );
}
