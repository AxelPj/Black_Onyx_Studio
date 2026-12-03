import Button from '../commun/Button';
import HandDrawnFrame from '../commun/HandDrawnFrame';
import RingDivider from './RingDivider';

const menuVideo = '/dawnfall/dawnfall-menu.mp4';
const logo = '/dawnfall/dawnfall-logo.png';
const gameplay = '/dawnfall/dawnfall-gameplay.mp4';
const boss = '/dawnfall/dawnfall-boss.png';

/**
 * Section 3 — DawnFall.
 * Fond : vidéo du menu teintée orangé. Logo centré en haut, texte à gauche,
 * extrait de gameplay à droite (cadre tracé à la main),
 * la géante derrière l'anneau noir qui fait la transition vers la section suivante.
 */
export default function DawnfallSection({
  pitch = '[Le pitch du jeu en deux ou trois phrases]',
  meta = '[Plateformes] · [Date de sortie]',
  primary = { label: 'Visiter le site du jeu', href: '#' },
  secondary = { label: 'Liste de souhaits', href: '#' },
}) {
  return (
    <div className="bo-df">
      <div className="bo-df__bg" aria-hidden="true">
        <video src={menuVideo} autoPlay muted loop playsInline />
        <div className="bo-df__tint" />
        <div className="bo-df__wash" />
        <div className="bo-df__side" />
      </div>
      <img className="bo-df__boss" src={boss} alt="" aria-hidden="true" />

      <section id="dawnfall" className="bo-container bo-df__inner" aria-labelledby="df-t">
        <p className="bo-kick bo-df__kick">Notre jeu</p>
        <h2 id="df-t" className="bo-df__logo">
          <img src={logo} alt="DawnFall — Flowers & Thorns" />
        </h2>

        <div className="bo-df__grid">
          <div className="bo-df__text">
            <p className="bo-df__pitch">{pitch}</p>
            <p className="bo-df__meta">{meta}</p>
            <div className="bo-df__ctas">
              <Button variant="dark" href={primary.href}>{primary.label}</Button>
              <Button variant="ghost-dark" href={secondary.href}>{secondary.label}</Button>
            </div>
          </div>
          <HandDrawnFrame
            className="bo-df__video"
            cut={[320, 80]} /* coins haut gauche et bas droit coupés en diagonale : largeur, hauteur (pour 1000 px de large) */
            cutBottomRight={[320, 80]}
            src={gameplay}
            alt="Extrait de DawnFall : le héros face à une géante couronnée dans une forêt sous la pluie"
          />
        </div>
      </section>

      <RingDivider className="bo-df__ring" />
    </div>
  );
}
