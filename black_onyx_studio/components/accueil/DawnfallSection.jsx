'use client';

import DawnfallVideos from './DawnfallVideos';
import RingDivider from './RingDivider';
import Button from '../commun/Button';
import VideoAuto from '../commun/VideoAuto';
import TexteEnLignes from '../commun/TexteEnLignes';
import { masqueRonces } from './SeparateurRonces';
import { jouerSon } from '../commun/son';
import { useI18n } from '@/lib/useI18n';

// Haut de la section découpé en ronce : elle remonte sous le bas du Studio, la bannière remplit la ronce jusqu'aux épines
const RONCE = masqueRonces({ ligne: [[0, 14], [540, 26], [1440, 46]], graine: 11 });

// Fond : boucle de 10,6 s tirée de Main_Menu_Animation_AfterEffect_v02 (2:01–2:13), fondu de 1,5 s au raccord
const videoMenu = '/dawnfall/dawnfall-menu-boucle.mp4';
// Illustration en bandeau derrière le logo (banner.png réduite à 2880 px de large)
const banniere = '/dawnfall/banner.webp';
const logo = '/dawnfall/dawnfall-logo.webp';
// Proxima animée (WebP animé, 480 × 270 px natifs, fond transparent)
const boss = '/dawnfall/proxima.webp';
// Sons au clic : intro DawnFall (logo) et cri de Proxima
const sonLogo = '/audio/dawnfall-logo.m4a';
const sonProxima = '/audio/proxima.m4a';
// Le cri de Proxima est enregistré bien plus fort que les autres sons : joué à 30 % du volume
const VOLUME_PROXIMA = 0.3;

export default function DawnfallSection() {
  const { t } = useI18n();

  return (
    <div id="dawnfall" className="dawnfall" style={{ '--masque-ronces': RONCE }} /* ancre du bouton « Découvrir DawnFall » : le haut de la section (ronces comprises) */>
      <FondDawnfall />
      <button type="button" className="dawnfall__proxima apparition apparition--surgit" onClick={() => jouerSon(sonProxima, VOLUME_PROXIMA).catch(() => {})} aria-label={t.accueil.ecouterProxima}>
        <img loading="lazy" className="pixel-net" src={boss} alt="" />
      </button>
      <ContenuDawnfall />
      <RingDivider className="dawnfall__arche" />
    </div>
  );
}

function FondDawnfall() {
  return (
    <div className="dawnfall__fond" aria-hidden="true">
      <VideoAuto src={videoMenu} />
      <img loading="lazy" className="dawnfall__banniere" src={banniere} alt="" />
      <div className="dawnfall__teinte" />
      <div className="dawnfall__voile" />
      <div className="dawnfall__degrade" />
    </div>
  );
}

function ContenuDawnfall() {
  const { t, lien } = useI18n();

  return (
    <section className="conteneur dawnfall__contenu" aria-labelledby="df-t">
      <h2 id="df-t" className="dawnfall__logo apparition">
        <button type="button" className="dawnfall__logo-bouton" onClick={() => jouerSon(sonLogo).catch(() => {})}>
          <img loading="lazy" src={logo} alt="DawnFall — Flowers & Thorns" />
        </button>
      </h2>

      <div className="dawnfall__grille">
        <div className="dawnfall__texte">
          <TexteEnLignes className="dawnfall__pitch">{t.accueil.dawnfallPitch}</TexteEnLignes>
          <div className="dawnfall__boutons apparition" style={{ '--delai': '250ms' }}>
            <Button variante="sombre" href={lien('/dawnfall')}>{t.accueil.decouvrirDawnfall}</Button>
          </div>
        </div>
        <DawnfallVideos className="dawnfall__video apparition apparition--droite" />
      </div>
    </section>
  );
}
