'use client';

import TexteEnLignes from '../commun/TexteEnLignes';
import { masqueRonces } from '../accueil/SeparateurRonces';
import { useI18n } from '@/lib/useI18n';

// Haut en ronce : la section remonte sous le héros, la ronce a la texture brune de la section (comme l'accueil)
const RONCE = masqueRonces({ ligne: [[0, 30], [700, 12], [1440, 40]], graine: 7 });

export default function AProposJeu() {
  const t = useI18n().t.jeux;
  const titre = t.histoireTitre;
  const texte = t.histoireTexte.join('\n\n'); // paragraphes séparés par une ligne vide
  const infos = [
    { label: t.infos.genre, valeur: 'JRPG' },
    { label: t.infos.plateforme, valeur: 'PC' },
    { label: t.infos.sortie, valeur: '2031' },
  ];
  return (
    <section className="df-apropos" aria-labelledby="df-apropos-t" style={{ '--masque-ronces': RONCE }}>
      {/* Michael en fond, en bas à gauche : retourné (son bord coupé passe à gauche, hors de l'écran), le bas coupé par la section suivante */}
      <img loading="lazy" className="df-apropos__perso" src="/dawnfall/heros-histoire.webp" alt="" aria-hidden="true" />
      {/* Carte du village en fond, en haut à droite, fondue dans le brun */}
      <img loading="lazy" className="df-apropos__carte" src="/dawnfall/carte-village.webp" alt="" aria-hidden="true" />
      <div className="df-apropos__contenu">
        {/* Emblème (livre rouge, comme l'accueil) au-dessus du titre */}
        <img loading="lazy" className="df-embleme apparition" src="/accueil/icone-livre.webp" alt="" aria-hidden="true" />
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
