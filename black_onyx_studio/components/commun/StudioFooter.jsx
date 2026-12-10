import { cacheLife } from 'next/cache';
import './StudioFooter.css';

const logo = '/logo/logo-white.webp';
const icon = '/logo/icon.webp';
const potion = '/intro/potion.webp';

// Icônes Iconoir (https://iconoir.com, licence MIT), style trait.
const ICONS = {
  discord: (
    <svg width="22" height="22" aria-hidden="true" viewBox="0 0 24 24" strokeWidth="1.5" fill="none"><path d="M5.5 16C10.5 18.5 13.5 18.5 18.5 16" stroke="currentColor"  strokeLinecap="round" strokeLinejoin="round"/><path d="M15.5 17.5L16.5 19.5C16.5 19.5 20.6713 18.1717 22 16C22 15 22.5301 7.85339 19 5.5C17.5 4.5 15 4 15 4L14 6H12" stroke="currentColor"  strokeLinecap="round" strokeLinejoin="round"/><path d="M8.52832 17.5L7.52832 19.5C7.52832 19.5 3.35699 18.1717 2.02832 16C2.02832 15 1.49823 7.85339 5.02832 5.5C6.52832 4.5 9.02832 4 9.02832 4L10.0283 6H12.0283" stroke="currentColor"  strokeLinecap="round" strokeLinejoin="round"/><path d="M8.5 14C7.67157 14 7 13.1046 7 12C7 10.8954 7.67157 10 8.5 10C9.32843 10 10 10.8954 10 12C10 13.1046 9.32843 14 8.5 14Z" stroke="currentColor"  strokeLinecap="round" strokeLinejoin="round"/><path d="M15.5 14C14.6716 14 14 13.1046 14 12C14 10.8954 14.6716 10 15.5 10C16.3284 10 17 10.8954 17 12C17 13.1046 16.3284 14 15.5 14Z" stroke="currentColor"  strokeLinecap="round" strokeLinejoin="round"/></svg>
  ),
  x: (
    <svg width="22" height="22" aria-hidden="true" viewBox="0 0 24 24" strokeWidth="1.5" fill="none"><path d="M16.8198 20.7684L3.75317 3.96836C3.44664 3.57425 3.72749 3 4.22678 3H6.70655C6.8917 3 7.06649 3.08548 7.18016 3.23164L20.2468 20.0316C20.5534 20.4258 20.2725 21 19.7732 21H17.2935C17.1083 21 16.9335 20.9145 16.8198 20.7684Z" stroke="currentColor" strokeWidth="1.5"/><path d="M20 3L4 21" stroke="currentColor" strokeLinecap="round"/></svg>
  ),
  instagram: (
    <svg width="22" height="22" aria-hidden="true" strokeWidth="1.5" viewBox="0 0 24 24" fill="none"><path d="M12 16C14.2091 16 16 14.2091 16 12C16 9.79086 14.2091 8 12 8C9.79086 8 8 9.79086 8 12C8 14.2091 9.79086 16 12 16Z" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"/><path d="M3 16V8C3 5.23858 5.23858 3 8 3H16C18.7614 3 21 5.23858 21 8V16C21 18.7614 18.7614 21 16 21H8C5.23858 21 3 18.7614 3 16Z" stroke="currentColor" strokeWidth="1.5"/><path d="M17.5 6.51L17.51 6.49889" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"/></svg>
  ),
  youtube: (
    <svg width="22" height="22" aria-hidden="true" strokeWidth="1.5" viewBox="0 0 24 24" fill="none"><path d="M14 12L10.5 14V10L14 12Z" fill="currentColor" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"/><path d="M2 12.7075V11.2924C2 8.39705 2 6.94939 2.90549 6.01792C3.81099 5.08645 5.23656 5.04613 8.08769 4.96549C9.43873 4.92728 10.8188 4.8999 12 4.8999C13.1812 4.8999 14.5613 4.92728 15.9123 4.96549C18.7634 5.04613 20.189 5.08645 21.0945 6.01792C22 6.94939 22 8.39705 22 11.2924V12.7075C22 15.6028 22 17.0505 21.0945 17.9819C20.189 18.9134 18.7635 18.9537 15.9124 19.0344C14.5613 19.0726 13.1812 19.1 12 19.1C10.8188 19.1 9.43867 19.0726 8.0876 19.0344C5.23651 18.9537 3.81097 18.9134 2.90548 17.9819C2 17.0505 2 15.6028 2 12.7075Z" stroke="currentColor" strokeWidth="1.5"/></svg>
  ),
  tiktok: (
    <svg width="22" height="22" aria-hidden="true" strokeWidth="1.5" viewBox="0 0 24 24" fill="none"><path d="M21 8V16C21 18.7614 18.7614 21 16 21H8C5.23858 21 3 18.7614 3 16V8C3 5.23858 5.23858 3 8 3H16C18.7614 3 21 5.23858 21 8Z" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"/><path d="M10 12C8.34315 12 7 13.3431 7 15C7 16.6569 8.34315 18 10 18C11.6569 18 13 16.6569 13 15V6C13.3333 7 14.6 9 17 9" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"/></svg>
  ),
};

const DEFAULT_LINKS = [
  { label: 'Accueil', href: '/' },
  { label: 'Jeux', href: '/jeux' },
  { label: 'notre studio', href: '/studio' },
  { label: 'Contact', href: '/contact' },
];

// Remplace les « # » par vos adresses.
const DEFAULT_SOCIALS = [
  { network: 'discord', label: 'Discord', href: '#' },
  { network: 'x', label: 'X', href: '#' },
  { network: 'instagram', label: 'Instagram', href: '#' },
  { network: 'youtube', label: 'YouTube', href: '#' },
  { network: 'tiktok', label: 'TikTok', href: '#' },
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
 * Props : links, socials ({ network: 'discord'|'x'|'instagram'|'youtube'|'tiktok', label, href }), legal, homeHref
 */
export default function StudioFooter({
  links = DEFAULT_LINKS,
  socials = DEFAULT_SOCIALS,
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
                  {ICONS[s.network]}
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
