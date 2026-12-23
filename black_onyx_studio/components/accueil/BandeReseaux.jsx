'use client';

import { ICONES_RESEAUX, RESEAUX } from '../commun/reseaux';
import { useI18n } from '@/lib/useI18n';

export default function BandeReseaux() {
  const titre = useI18n().t.accueil.reseauxTitre;

  return (
    <div className="studio__reseaux">
      <h3 className="studio__reseaux-titre apparition">{titre}</h3>
      <ul className="studio__reseaux-liste apparition" style={{ '--delai': '80ms' }}>
        {RESEAUX.map((r) => (
          <li key={r.reseau}>
            <a className="studio__reseau" href={r.adresse} aria-label={r.libelle} target="_blank" rel="noopener noreferrer">
              {ICONES_RESEAUX[r.reseau]}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
