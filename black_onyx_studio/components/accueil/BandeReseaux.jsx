import { ICONES_RESEAUX, RESEAUX } from '../commun/reseaux';

/** « Suivez-nous sur les réseaux » : titre + les réseaux du footer, en bas de la section Studio (accueil). */
export default function BandeReseaux({ titre = 'Suivez-nous sur les réseaux' }) {
  return (
    <div className="studio__reseaux">
      <h3 className="studio__reseaux-titre apparition">{titre}</h3>
      <ul className="studio__reseaux-liste apparition" style={{ '--delai': '150ms' }}>
        {RESEAUX.map((r) => (
          <li key={r.network}>
            <a className="studio__reseau" href={r.href} aria-label={r.label} target="_blank" rel="noopener noreferrer">
              {ICONES_RESEAUX[r.network]}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
