'use client';

import Button from '@/components/commun/Button';
import RingDivider from '@/components/accueil/RingDivider';
import './erreur-404.css';
import { useI18n } from '@/lib/useI18n';

const illustration = '/erreur/404.webp'; // « image test.png », réduite à 1920 px

export default function PageIntrouvable() {
  const { t, lien } = useI18n();

  return (
    <main className="erreur-404">
      <img className="erreur-404__fond" src={illustration} alt="" aria-hidden="true" />
      <div className="erreur-404__voile" aria-hidden="true" />

      <div className="erreur-404__contenu">
        <p className="erreur-404__code">404</p>
        <h1 className="erreur-404__titre">{t.erreur.titre}</h1>
        <p className="erreur-404__texte">{t.erreur.texte}</p>
        <Button variante="dore" href={lien('/')}>{t.erreur.retour}</Button>
      </div>
      <RingDivider className="arche-pied erreur-404__arche" />
    </main>
  );
}
