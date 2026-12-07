'use client';

import { useEffect, useRef, useState } from 'react';
import Button from '../commun/Button';
import useParallax from '../commun/useParallax';
import SeparateurRonces from './SeparateurRonces';
import { ronceSegment } from './ronces';
const rose = '/accueil/rose.webp';

// Bord de la photo, en fractions de la section : ligne brisée [x, y] (x croissant), un point au milieu = un coude.
// Le clip-path de .studio__photo (accueil.css) en est la version sans ondulation, utilisée avant que la ronce soit dessinée.
// En haut, la ronce passe au-dessus de la diagonale et monte d'un coup jusqu'au bord, pour casser la régularité ;
// en bas, elle arrive juste avant le bouton et plonge sous la ronce du bas.
const DIAGONALE = [[0.16, 0], [0.26, 0.2], [0.78, 1]];
const DIAGONALE_MOBILE = [[0, 0.6], [1, 0.82]]; // ≤ 800 px : bande en bas de la section

const StepsIcon = () => (
  <svg width="96" height="96" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M19.9161 17.6332C20.4491 17.5542 20.9557 17.8 21.1701 18.2943C21.2733 18.5325 21.3833 18.8345 21.4835 19.2084C21.7832 20.3266 21.1082 21.3393 19.9992 21.6713C19.8698 21.71 19.732 21.7484 19.5861 21.7875C19.4402 21.8266 19.3014 21.8618 19.1701 21.8929C18.0438 22.1598 16.9531 21.6213 16.6535 20.5033C16.5532 20.1292 16.4976 19.8121 16.4679 19.5541C16.4064 19.0188 16.7218 18.553 17.2228 18.3548C17.5487 18.226 17.9869 18.0753 18.5509 17.9242C19.1147 17.7731 19.5695 17.6846 19.9161 17.6332Z" fill="currentColor"/>
    <path d="M4.14857 12.6332C4.4953 12.6845 4.95074 12.7731 5.51478 12.9242C6.07863 13.0753 6.51701 13.226 6.8429 13.3548C7.34377 13.553 7.65933 14.0189 7.59779 14.5541C7.56809 14.8121 7.51151 15.1292 7.41126 15.5033C7.11147 16.6212 6.02097 17.1599 4.89466 16.8929C4.76354 16.8618 4.62529 16.8265 4.47962 16.7875C4.33378 16.7484 4.19577 16.7099 4.06654 16.6713C2.95748 16.3393 2.28253 15.3266 2.58216 14.2084C2.68236 13.8345 2.79237 13.5325 2.89564 13.2943C3.10993 12.8001 3.61569 12.5543 4.14857 12.6332Z" fill="currentColor"/>
    <path d="M15.7042 7.29918C17.6638 6.77421 19.4281 7.97245 20.0148 9.91442C20.0923 10.1709 20.1704 10.4458 20.2492 10.7396C20.3279 11.0335 20.398 11.3107 20.4591 11.5716C20.922 13.5469 19.9929 15.4675 18.0333 15.9925C16.0739 16.5175 14.3096 15.3191 13.7228 13.3773C13.6453 13.1207 13.5662 12.8451 13.4874 12.5511C13.4087 12.2573 13.3396 11.98 13.2785 11.7191C12.8156 9.7439 13.7446 7.82426 15.7042 7.29918Z" fill="currentColor"/>
    <path d="M4.05091 4.91442C4.63765 2.9724 6.40187 1.77411 8.36146 2.29918C10.321 2.82429 11.2501 4.74393 10.7872 6.71911C10.7261 6.98004 10.656 7.25725 10.5773 7.55114C10.4985 7.84513 10.4204 8.12068 10.3429 8.37731C9.75613 10.3191 7.99173 11.5174 6.03236 10.9925C4.07277 10.4675 3.1437 8.54685 3.60657 6.57165C3.66771 6.31078 3.73684 6.03341 3.81556 5.73961C3.89429 5.44578 3.97342 5.17093 4.05091 4.91442Z" fill="currentColor"/>
  </svg>
);

/**
 * Ronce le long de la diagonale : mesurée sur la section, elle file sous la ronce du bas (SeparateurRonces).
 * Elle ondule légèrement : la photo (decoupeRef) est découpée le long de sa tige pour rester bordée par elle.
 */
function RonceDiagonale({ decoupeRef, graine = 21 }) {
  const ref = useRef(null);
  const [chemins, setChemins] = useState(null);
  useEffect(() => {
    const section = ref.current?.parentElement;
    if (!section) return;
    const mobile = window.matchMedia('(max-width: 800px)');
    const dessiner = () => {
      const { width: w, height: h } = section.getBoundingClientRect();
      const points = (mobile.matches ? DIAGONALE_MOBILE : DIAGONALE).map(([x, y]) => [x * w, y * h]);
      const { chemins: d, centre } = ronceSegment({ points, graine, depasse: 60 });
      setChemins({ w, h, d });
      // Découpe de la photo : sous la tige, fermée largement hors de la section (coin bas gauche).
      const [debut, fin] = [centre[0], centre[centre.length - 1]];
      const contour = [...centre, [fin[0] + 200, h + 200], [debut[0] - 200, h + 200], [debut[0] - 200, debut[1]]];
      if (decoupeRef.current) decoupeRef.current.style.clipPath = `polygon(${contour.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(', ')})`;
    };
    dessiner();
    const obs = new ResizeObserver(dessiner);
    obs.observe(section);
    mobile.addEventListener('change', dessiner);
    return () => { obs.disconnect(); mobile.removeEventListener('change', dessiner); };
  }, [graine, decoupeRef]);
  return (
    <svg ref={ref} className="studio__ronce" aria-hidden="true" viewBox={chemins ? `0 0 ${chemins.w} ${chemins.h}` : undefined}>
      {chemins?.d.map((d, i) => <path key={i} d={d} />)}
    </svg>
  );
}

/**
 * Section 2 — Le studio.
 * La photo remplit le bas gauche, coupée en diagonale (coin haut gauche → bas, juste avant le bouton),
 * bordée d'une ronce qui rejoint celle du bas. Parallaxe : la photo défile plus lentement que la page.
 * Texte à droite, au-dessus de la diagonale. Sans photo, un fond de remplacement s'affiche.
 */
export default function StudioSection({
  text = 'Nous avons pour objectif un travail plus éthique, ainsi qu’une conception et une production humaines, fondées sur la passion et l’amour du jeu vidéo, en mettant le joueur au premier plan. Plus que des jeux, nous souhaitons créer des souvenirs et des moments mémorables, pour rendre chaque expérience personnelle et unique.',
  photo = null,
  photoAlt = 'L’équipe de Black Onyx Studio',
  cta = { label: 'Découvrir le studio', href: '/studio' },
}) {
  const photoRef = useParallax(0.3);
  const decoupeRef = useRef(null);
  return (
    <section id="studio" className="studio" aria-labelledby="studio-t">
      <div ref={decoupeRef} className="studio__photo">
        {photo
          ? <img ref={photoRef} src={photo} alt={photoAlt} />
          : <div ref={photoRef} className="studio__photo-vide"><span>Photo du studio à venir</span></div>}
      </div>
      <RonceDiagonale decoupeRef={decoupeRef} />
      <img className="studio__rose" src={rose} alt="" aria-hidden="true" />

      <div className="studio__contenu">
        <h2 id="studio-t" className="titre-section"><span className="texte-blanc">Le</span> <span className="texte-orange">Studio</span></h2>
        <div className="studio__presentation">
          <div className="studio__icones" aria-hidden="true">
            <StepsIcon />
          </div>
          <p className="studio__texte">{text}</p>
        </div>
        <Button variant="gold" className="studio__bouton" href={cta.href}>{cta.label}</Button>
      </div>

      {/* L'orangé de DawnFall déborde dans le noir, en bas ; la ronce diagonale passe dessous.
          (Le séparateur du haut est dans l'intro : voir HeroIntro.jsx) */}
      <SeparateurRonces position="bas" ligne={[[0, 48], [900, 26], [1440, 14]]} graine={11} />
    </section>
  );
}
