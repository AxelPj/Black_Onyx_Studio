import TexteEnLignes from '../commun/TexteEnLignes';
import { masqueRonces } from '../accueil/SeparateurRonces';

// Haut en ronce : la section remonte sous le héros, la ronce a la texture brune de la section (comme l'accueil)
const RONCE = masqueRonces({ ligne: [[0, 30], [700, 12], [1440, 40]], graine: 7 });

/**
 * Section « Histoire » de la page Jeux, sous le héros : présentation de DawnFall et fiche du jeu.
 * Props : titre, texte (« \n » = retour à la ligne), infos [{ label, valeur }]
 */
export default function AProposJeu({
  titre = 'Histoire',
  // paragraphes séparés par une ligne vide (« \n\n »)
  texte = [
    "Affrontez un monde abandonné par les divinités dans ce RPG de fantasy noire axé sur l'histoire. Explorez des contrées oubliées des prières, combattez des horreurs difformes et tissez des liens avec des compagnons qui partagent votre lutte désespérée.",
    "Alors que les nations sombrent dans la guerre et la famine, les prières de l’humanité adressées aux Dieux Primordiaux restent sans réponse.",
    "De plus, les Hérauts des Primordiaux ont renié les idéaux qu’ils incarnaient autrefois, ralliant les masses et conduisant l’humanité vers un destin sinistre.",
    "Lorsque l’impensable s’abat sur le village autrefois idyllique de notre héros, Michael, celui-ci doit lui aussi se jeter dans la bataille. Pris entre les atrocités commises par les hommes et les machinations des Hérauts, ce simple fleuriste se retrouve entraîné dans une lutte pour le sens même de l’existence humaine.",
    "Le salut peut-il encore s’épanouir au milieu des fleurs et des épines ?",
  ].join('\n\n'),
  infos = [
    { label: 'Genre', valeur: 'JRPG' },
    { label: 'Plateforme', valeur: 'PC' },
    { label: 'Sortie', valeur: '2031' },
  ],
}) {
  return (
    <section className="df-apropos" aria-labelledby="df-apropos-t" style={{ '--masque-ronces': RONCE }}>
      {/* Michael en fond, en bas à gauche : retourné (son bord coupé passe à gauche, hors de l'écran), le bas coupé par la section suivante */}
      <img className="df-apropos__perso" src="/dawnfall/heros-histoire.webp" alt="" aria-hidden="true" />
      {/* Carte du village en fond, en haut à droite, fondue dans le brun */}
      <img className="df-apropos__carte" src="/dawnfall/carte-village.webp" alt="" aria-hidden="true" />
      <div className="df-apropos__contenu">
        {/* Emblème (rose et épines) au-dessus du titre */}
        <img className="df-apropos__embleme apparition" src="/dawnfall/embleme-histoire.svg" alt="" aria-hidden="true" />
        <h2 id="df-apropos-t" className="df-apropos__titre df-cadre-titre apparition">{titre}</h2>
        <TexteEnLignes className="df-apropos__texte" delai="80ms">{texte}</TexteEnLignes>
        <dl className="df-apropos__infos apparition" style={{ '--delai': '220ms' }}>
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
