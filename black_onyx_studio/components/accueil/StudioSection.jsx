'use client';

import Button from '../commun/Button';
import { motion } from 'motion/react';
import useParallax from '../commun/useParallax';
import TexteEnLignes from '../commun/TexteEnLignes';
import { masqueRonces } from './SeparateurRonces';
import BandeReseaux from './BandeReseaux';
import { useI18n } from '@/lib/useI18n';

// Haut en ronce : la section remonte sous le hero, découpée en ronce (même tracé qu'avant dans HeroIntro) ;
// la ronce a ainsi la texture brune de la section, sans coupure.
const RONCE = masqueRonces({ ligne: [[0, 4], [900, 24], [1440, 200]], graine: 3, hauteur: 240 });
const rose = '/accueil/rose.webp';
// Icône livre (diapo « Design Pillars », détourée) à gauche du titre
const livre = '/accueil/icone-livre.webp';
// Bouquets de roses des coins bas (diapo « Design Pillars », détourés)
const rosesGauche = '/accueil/roses-gauche.webp';
const rosesDroite = '/accueil/roses-droite.webp';
// Personnages de DawnFall en pixel art, en fond du cadre tant qu'il n'y a pas de photo
const persos = '/accueil/personnages-studio.webp';

export default function StudioSection({ photo = null }) {
  return (
    <section id="studio" className="studio" aria-labelledby="studio-t" style={{ '--masque-ronces': RONCE }}>
      <CadrePhoto photo={photo} />
      <img loading="lazy" className="studio__rose" src={rose} alt="" aria-hidden="true" />
      <img loading="lazy" className="studio__roses studio__roses--gauche" src={rosesGauche} alt="" aria-hidden="true" />
      <img loading="lazy" className="studio__roses studio__roses--droite" src={rosesDroite} alt="" aria-hidden="true" />
      <ContenuStudio />

      {/* Fin de section : « Suivez-nous sur les réseaux », sur toute la largeur */}
      <BandeReseaux />

      {/* La ronce du bas est le haut découpé de la section DawnFall, qui remonte ici (voir DawnfallSection.jsx).
          Le séparateur du haut est dans l'intro : voir HeroIntro.jsx */}
    </section>
  );
}

function CadrePhoto({ photo }) {
  const { t } = useI18n();
  const [refCadre, decalage] = useParallax();

  return (
    <div ref={refCadre} className="studio__photo apparition apparition--gauche">
      {photo
        ? <motion.img loading="lazy" src={photo} alt={t.accueil.photoAlt} style={{ y: decalage }} />
        : (
          <motion.div className="studio__photo-vide" style={{ y: decalage }}>
            <img loading="lazy" className="studio__persos pixel-net" src={persos} alt="" aria-hidden="true" />
            <span>{t.accueil.photoAVenir}</span>
          </motion.div>
        )}
    </div>
  );
}

function ContenuStudio() {
  const { t, lien } = useI18n();

  return (
    <div className="studio__contenu">
      <h2 id="studio-t" className="titre-section studio__titre apparition">
        <img loading="lazy" className="studio__icone" src={livre} alt="" aria-hidden="true" />
        <span><span className="texte-blanc">{t.accueil.studioTitre[0]}</span> <span className="texte-orange">{t.accueil.studioTitre[1]}</span></span>
      </h2>
      <div className="studio__presentation">
        <TexteEnLignes className="studio__texte" delai="80ms">{t.accueil.studioTexte}</TexteEnLignes>
      </div>
      <div className="apparition studio__cta" style={{ '--delai': '300ms' }}>
        <Button variante="dore" className="studio__bouton" href={lien('/studio')}>{t.accueil.decouvrirStudio}</Button>
      </div>
    </div>
  );
}
