'use client';

import Button from '../commun/Button';
import TexteEnLignes from '../commun/TexteEnLignes';
import './communaute.css';
import { RESEAUX } from '../commun/reseaux';
import { useI18n } from '@/lib/useI18n';

export default function CommunauteSection({
  discord = RESEAUX.find((r) => r.reseau === 'discord').adresse, // lien Discord : dans components/commun/reseaux.jsx
  email = 'Team@blackonyxstudio.com', // bouton sous le texte : ouvre l'envoi d'un mail
}) {
  const t = useI18n().t.communaute;

  return (
    <section id="recrutement" className="communaute" aria-labelledby="com-t">
      <div className="communaute__contenu">
        <div className="communaute__colonne">
          <h2 id="com-t" className="communaute__titre apparition">{t.titre}</h2>
          <TexteEnLignes className="communaute__texte" delai="60ms">{t.texte}</TexteEnLignes>
          <div className="apparition" style={{ '--delai': '220ms' }}><Button variante="dore" taille="petit" href={discord}>{t.discord}</Button></div>
        </div>
        <div className="communaute__colonne">
          <h2 className="communaute__titre apparition" style={{ '--delai': '80ms' }}>{t.artisteTitre}</h2>
          <TexteEnLignes className="communaute__texte" delai="140ms">{t.artisteTexte}</TexteEnLignes>
          <div className="apparition" style={{ '--delai': '300ms' }}><Button variante="dore" taille="petit" href={`mailto:${email}`}>{email}</Button></div>
        </div>
      </div>
    </section>
  );
}
