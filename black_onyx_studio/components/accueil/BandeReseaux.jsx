import { masqueRonces } from './SeparateurRonces';
import { ICONES_RESEAUX, RESEAUX } from '../commun/reseaux';

// Haut de la bande découpé en ronce : elle remonte sous le bas de la section Studio (même principe que DawnFall).
// Son bas est recouvert par la ronce du haut de DawnFall : la bande est ainsi entre deux ronces.
const RONCE = masqueRonces({ ligne: [[0, 40], [900, 22], [1440, 12]], graine: 21 });

/** Bande noire « Suivez-nous sur les réseaux » entre la section Studio et DawnFall (accueil). */
export default function BandeReseaux({ titre = 'Suivez-nous sur nos réseaux' }) {
  return (
    <section className="bande-reseaux" aria-labelledby="reseaux-t" style={{ '--masque-ronces': RONCE }}>
      <h2 id="reseaux-t" className="bande-reseaux__titre apparition">{titre}</h2>
      <ul className="bande-reseaux__liste apparition" style={{ '--delai': '150ms' }}>
        {RESEAUX.map((r) => (
          <li key={r.network}>
            <a className="bande-reseaux__lien" href={r.href} aria-label={r.label} target="_blank" rel="noopener noreferrer">
              {ICONES_RESEAUX[r.network]}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
