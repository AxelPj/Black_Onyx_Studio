'use client';

import Button from '../commun/Button';
import { motion } from 'motion/react';
import useParallax from '../commun/useParallax';
import TexteEnLignes from '../commun/TexteEnLignes';
import { masqueRonces } from './SeparateurRonces';
import BandeReseaux from './BandeReseaux';
// Haut en ronce : la section remonte sous le hero, découpée en ronce (même tracé qu'avant dans HeroIntro) ;
// la ronce a ainsi la texture brune de la section, sans coupure.
const RONCE = masqueRonces({ ligne: [[0, 4], [900, 24], [1440, 200]], graine: 3, hauteur: 240 });
const rose = '/accueil/rose.webp';
// Icône livre (diapo « Design Pillars », détourée) à gauche du titre
const livre = '/accueil/icone-livre.webp';
// Bouquets de roses des coins bas (diapo « Design Pillars », détourés)
const rosesGauche = '/accueil/roses-gauche.webp';
const rosesDroite = '/accueil/roses-droite.webp';


/**
 * Section 2 — Le studio.
 * Photo à gauche, dans le même cadre déchiré que les vidéos DawnFall (masque cadre-video.png),
 * qui défile plus lentement que la page (parallaxe) ; texte à droite.
 * Texte à droite, au-dessus de la diagonale. Sans photo, un fond de remplacement s'affiche.
 */
export default function StudioSection({
  text = 'Black Onyx est un studio indépendant international fondé en France, qui rassemble aussi bien des professionnels chevronnés passionnés que des nouveaux venus, afin de mettre nos talents et notre vision artistique au service d’une narration brute et humaine qui invite les joueurs à réfléchir à leur propre place dans le monde.',
  photo = null,
  photoAlt = 'L’équipe de Black Onyx Studio',
  cta = { label: 'Découvrir le studio', href: '/studio' },
}) {
  const [cadreRef, photoY] = useParallax();
  return (
    <section id="studio" className="studio" aria-labelledby="studio-t" style={{ '--masque-ronces': RONCE }}>
      <div ref={cadreRef} className="studio__photo apparition apparition--gauche">
        {photo
          ? <motion.img src={photo} alt={photoAlt} style={{ y: photoY }} />
          : <motion.div className="studio__photo-vide" style={{ y: photoY }}><span>Photo du studio à venir</span></motion.div>}
      </div>
      <img className="studio__rose" src={rose} alt="" aria-hidden="true" />
      <img className="studio__roses studio__roses--gauche" src={rosesGauche} alt="" aria-hidden="true" />
      <img className="studio__roses studio__roses--droite" src={rosesDroite} alt="" aria-hidden="true" />

      <div className="studio__contenu">
        <h2 id="studio-t" className="titre-section studio__titre apparition">
          <img className="studio__icone" src={livre} alt="" aria-hidden="true" />
          <span><span className="texte-blanc">Le</span> <span className="texte-orange">Studio</span></span>
        </h2>
        <div className="studio__presentation">
          <TexteEnLignes className="studio__texte" delai="80ms">{text}</TexteEnLignes>
        </div>
        <div className="apparition studio__cta" style={{ '--delai': '300ms' }}>
          <Button variant="gold" className="studio__bouton" href={cta.href}>{cta.label}</Button>
        </div>
      </div>

      {/* Fin de section : « Suivez-nous sur les réseaux », sur toute la largeur */}
      <BandeReseaux />

      {/* La ronce du bas est le haut découpé de la section DawnFall, qui remonte ici (voir DawnfallSection.jsx).
          Le séparateur du haut est dans l'intro : voir HeroIntro.jsx */}
    </section>
  );
}
