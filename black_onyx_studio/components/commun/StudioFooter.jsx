import { cacheLife } from 'next/cache';
import Link from 'next/link';
import { lien, textes } from '@/lib/i18n';
import './StudioFooter.css';
import { ICONES_RESEAUX, RESEAUX } from './reseaux';

const logo = '/logo/logo-white.webp';
const icon = '/logo/icon.webp';
const potion = '/intro/potion.webp';

// Pages du pied de page (libellés : pied.liens des dictionnaires) ; confidentialité et cookies sont des sections des mentions légales
const PAGES = [['accueil', '/'], ['jeux', '/dawnfall'], ['studio', '/studio']];

// Année du copyright. Avec Cache Components, Next refuse `new Date()` pendant le prérendu :
// on met la valeur en cache, recalculée chaque jour (la page reste statique).
async function CurrentYear() {
  'use cache';
  cacheLife('days');
  return new Date().getFullYear();
}

export default function StudioFooter({ lang = 'fr', socials = RESEAUX }) {
  const t = textes(lang).pied;
  const links = PAGES.map(([cle, chemin]) => ({ label: t.liens[cle], href: lien(chemin, lang) }));
  const legal = [{ label: t.mentions, href: lien('/mentions-legales', lang) }];
  const homeHref = lien('/', lang);
  return (
    <div className="pied-de-page">
      <footer className="pied-de-page__bloc">
        <img loading="lazy" className="pied-de-page__potion" src={potion} alt="" aria-hidden="true" />
        <div className="pied-de-page__contenu">
          <Link className="pied-de-page__marque" href={homeHref} aria-label={textes(lang).commun.accueilAria}>
            <img loading="lazy" className="pied-de-page__icone" src={icon} alt="" aria-hidden="true" />
            <img loading="lazy" className="pied-de-page__logo" src={logo} alt="Black Onyx Studio" />
          </Link>

          <nav className="pied-de-page__liens" aria-label={t.navAria}>
            {links.map((l) => (
              <Link key={l.href} className="pied-de-page__lien" href={l.href}>{l.label}</Link>
            ))}
          </nav>

          <ul className="pied-de-page__reseaux" aria-label={t.reseauxAria}>
            {socials.map((s) => (
              <li key={s.network}>
                <a className="pied-de-page__reseau" href={s.href} aria-label={s.label} target="_blank" rel="noopener noreferrer">
                  {ICONES_RESEAUX[s.network]}
                </a>
              </li>
            ))}
          </ul>

          <div className="pied-de-page__bas">
            <span>© <CurrentYear /> {t.droits}</span>
            <nav className="pied-de-page__mentions" aria-label={t.legalAria}>
              {legal.map((l) => (
                <Link key={l.href} className="pied-de-page__lien pied-de-page__lien--petit" href={l.href}>{l.label}</Link>
              ))}
            </nav>
            <span className="pied-de-page__credit">
              {t.credit}{' '}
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
