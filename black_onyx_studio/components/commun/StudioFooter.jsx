import Link from 'next/link';
import { lien, textes } from '@/lib/i18n';
import './StudioFooter.css';
import { ICONES_RESEAUX, RESEAUX } from './reseaux';

const logo = '/logo/logo-white.webp';
const icone = '/logo/icon.webp';
const potion = '/intro/potion.webp';

// Pages du pied de page (libellés : pied.liens des dictionnaires) ; confidentialité et cookies sont des sections des mentions légales
const PAGES = [['accueil', '/'], ['jeux', '/dawnfall'], ['studio', '/studio']];

// Année du copyright, figée au build (pages statiques) : un nouveau déploiement la met à jour.
const annee = new Date().getFullYear();

export default function StudioFooter({ langue = 'fr', reseaux = RESEAUX }) {
  const t = textes(langue).pied;
  const liens = PAGES.map(([cle, chemin]) => ({ libelle: t.liens[cle], adresse: lien(chemin, langue) }));

  return (
    <div className="pied-de-page">
      <footer className="pied-de-page__bloc">
        <img loading="lazy" className="pied-de-page__potion" src={potion} alt="" aria-hidden="true" />
        <div className="pied-de-page__contenu">
          <Link className="pied-de-page__marque" href={lien('/', langue)} aria-label={textes(langue).commun.accueilAria}>
            <img loading="lazy" className="pied-de-page__icone" src={icone} alt="" aria-hidden="true" />
            <img loading="lazy" className="pied-de-page__logo" src={logo} alt="Black Onyx Studio" />
          </Link>
          <nav className="pied-de-page__liens" aria-label={t.navAria}>
            {liens.map((l) => (
              <Link key={l.adresse} className="pied-de-page__lien" href={l.adresse}>{l.libelle}</Link>
            ))}
          </nav>
          <ListeReseaux reseaux={reseaux} libelle={t.reseauxAria} />
          <BasDePage langue={langue} />
        </div>
      </footer>
    </div>
  );
}

function ListeReseaux({ reseaux, libelle }) {
  return (
    <ul className="pied-de-page__reseaux" aria-label={libelle}>
      {reseaux.map((r) => (
        <li key={r.reseau}>
          <a className="pied-de-page__reseau" href={r.adresse} aria-label={r.libelle} target="_blank" rel="noopener noreferrer">
            {ICONES_RESEAUX[r.reseau]}
          </a>
        </li>
      ))}
    </ul>
  );
}

function BasDePage({ langue }) {
  const t = textes(langue).pied;
  const mentions = [{ libelle: t.mentions, adresse: lien('/mentions-legales', langue) }];

  return (
    <div className="pied-de-page__bas">
      <span>© {annee} {t.droits}</span>
      <nav className="pied-de-page__mentions" aria-label={t.legalAria}>
        {mentions.map((l) => (
          <Link key={l.adresse} className="pied-de-page__lien pied-de-page__lien--petit" href={l.adresse}>{l.libelle}</Link>
        ))}
      </nav>
      <span className="pied-de-page__credit">
        {t.credit}{' '}
        <a className="pied-de-page__lien pied-de-page__lien--petit" href="https://ourobos.fr" target="_blank" rel="noopener noreferrer">
          Ourobos
        </a>
      </span>
    </div>
  );
}
