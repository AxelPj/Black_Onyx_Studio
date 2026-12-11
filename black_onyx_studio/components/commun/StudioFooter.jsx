import { cacheLife } from 'next/cache';
import './StudioFooter.css';
import { ICONES_RESEAUX, RESEAUX } from './reseaux';

const logo = '/logo/logo-white.webp';
const icon = '/logo/icon.webp';
const potion = '/intro/potion.webp';

const DEFAULT_LINKS = [
  { label: 'Accueil', href: '/' },
  { label: 'Jeux', href: '/jeux' },
  { label: 'notre studio', href: '/studio' },
];


const DEFAULT_LEGAL = [
  { label: 'Mentions légales', href: '/mentions-legales' },
  { label: 'Confidentialité', href: '/confidentialite' },
  { label: 'Cookies', href: '/cookies' },
];

// Année du copyright. Avec Cache Components, Next refuse `new Date()` pendant le prérendu :
// on met la valeur en cache, recalculée chaque jour (la page reste statique).
async function CurrentYear() {
  'use cache';
  cacheLife('days');
  return new Date().getFullYear();
}

/**
 * Footer Black Onyx Studio : bloc centré arrondi, icône + logo en haut,
 * liens, réseaux, ligne légale, et la potion du gobelin en fond en bas à droite.
 *
 * Props : links, socials ({ network: 'discord'|'instagram'|'tiktok'|'reddit'|'bluesky'|'x'|'youtube'|'twitch', label, href }), legal, homeHref
 */
export default function StudioFooter({
  links = DEFAULT_LINKS,
  socials = RESEAUX,
  legal = DEFAULT_LEGAL,
  homeHref = '/',
}) {
  return (
    <div className="pied-de-page">
      <footer className="pied-de-page__bloc">
        <img className="pied-de-page__potion" src={potion} alt="" aria-hidden="true" />
        <div className="pied-de-page__contenu">
          <a className="pied-de-page__marque" href={homeHref} aria-label="Black Onyx Studio — accueil">
            <img className="pied-de-page__icone" src={icon} alt="" aria-hidden="true" />
            <img className="pied-de-page__logo" src={logo} alt="Black Onyx Studio" />
          </a>

          <nav className="pied-de-page__liens" aria-label="Pied de page">
            {links.map((l) => (
              <a key={l.href} className="pied-de-page__lien" href={l.href}>{l.label}</a>
            ))}
          </nav>

          <ul className="pied-de-page__reseaux" aria-label="Réseaux sociaux">
            {socials.map((s) => (
              <li key={s.network}>
                <a className="pied-de-page__reseau" href={s.href} aria-label={s.label} target="_blank" rel="noopener noreferrer">
                  {ICONES_RESEAUX[s.network]}
                </a>
              </li>
            ))}
          </ul>

          <div className="pied-de-page__bas">
            <span>© <CurrentYear /> Black Onyx Studio. Tous droits réservés.</span>
            <nav className="pied-de-page__mentions" aria-label="Informations légales">
              {legal.map((l) => (
                <a key={l.href} className="pied-de-page__lien pied-de-page__lien--petit" href={l.href}>{l.label}</a>
              ))}
            </nav>
            <span className="pied-de-page__credit">
              Site distillée par{' '}
              <a className="pied-de-page__lien pied-de-page__lien--petit" href="https://ourobos.fr" target="_blank" rel="noopener noreferrer">
                Ourobos
              </a>
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
