import TexteEnLignes from '../commun/TexteEnLignes';
import { masqueRonces } from '../accueil/SeparateurRonces';

// Haut en ronce : la section remonte sous le héros, la ronce a la texture brune de la section (comme l'accueil)
const RONCE = masqueRonces({ ligne: [[0, 30], [700, 12], [1440, 40]], graine: 7 });

/**
 * Section « À propos » de la page Jeux, sous le héros : présentation de DawnFall et fiche du jeu.
 * Props : titre, texte (« \n » = retour à la ligne), infos [{ label, valeur }]
 */
export default function AProposJeu({
  titre = 'À propos',
  texte = 'Un JRPG sombre où la folie divine se heurte à la résilience humaine. Traversez un monde en déclin et battez-vous pour quelque chose de bien plus grand.',
  infos = [
    { label: 'Genre', valeur: 'JRPG' },
    { label: 'Plateforme', valeur: 'PC' },
    { label: 'Sortie', valeur: '2031' },
  ],
}) {
  return (
    <section className="df-apropos" aria-labelledby="df-apropos-t" style={{ '--masque-ronces': RONCE }}>
      <div className="df-apropos__contenu">
        <h2 id="df-apropos-t" className="df-apropos__titre apparition">{titre}</h2>
        <TexteEnLignes className="df-apropos__texte" delai="150ms">{texte}</TexteEnLignes>
        <dl className="df-apropos__infos apparition" style={{ '--delai': '400ms' }}>
          {infos.map((i) => (
            <div key={i.label}>
              <dt>{i.label}</dt>
              <dd>{i.valeur}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
