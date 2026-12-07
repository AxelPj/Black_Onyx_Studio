'use client';

import Button from '../commun/Button';
import useParallax from '../commun/useParallax';
import SeparateurRonces from './SeparateurRonces';
const rose = '/accueil/rose.webp';


/**
 * Section 2 — Le studio.
 * Photo à gauche, dans le même cadre déchiré que les vidéos DawnFall (masque cadre-video.png),
 * qui défile plus lentement que la page (parallaxe) ; texte à droite.
 * Texte à droite, au-dessus de la diagonale. Sans photo, un fond de remplacement s'affiche.
 */
export default function StudioSection({
  text = 'Nous avons pour objectif un travail plus éthique, ainsi qu’une conception et une production humaines, fondées sur la passion et l’amour du jeu vidéo, en mettant le joueur au premier plan. Plus que des jeux, nous souhaitons créer des souvenirs et des moments mémorables, pour rendre chaque expérience personnelle et unique.',
  photo = null,
  photoAlt = 'L’équipe de Black Onyx Studio',
  cta = { label: 'Découvrir le studio', href: '/studio' },
}) {
  const photoRef = useParallax(0.3);
  return (
    <section id="studio" className="studio" aria-labelledby="studio-t">
      <div className="studio__photo">
        {photo
          ? <img ref={photoRef} src={photo} alt={photoAlt} />
          : <div ref={photoRef} className="studio__photo-vide"><span>Photo du studio à venir</span></div>}
      </div>
      <img className="studio__rose" src={rose} alt="" aria-hidden="true" />

      <div className="studio__contenu">
        <h2 id="studio-t" className="titre-section"><span className="texte-blanc">Le</span> <span className="texte-orange">Studio</span></h2>
        <div className="studio__presentation">
          <p className="studio__texte">{text}</p>
        </div>
        <Button variant="gold" className="studio__bouton" href={cta.href}>{cta.label}</Button>
      </div>

      {/* L'orangé de DawnFall déborde dans le noir, en bas.
          (Le séparateur du haut est dans l'intro : voir HeroIntro.jsx) */}
      <SeparateurRonces position="bas" ligne={[[0, 48], [900, 26], [1440, 14]]} graine={11} />
    </section>
  );
}
