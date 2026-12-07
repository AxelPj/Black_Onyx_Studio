import Button from '@/components/commun/Button';
import './erreur-404.css';

const illustration = '/erreur/404.webp'; // « image test.png », réduite à 1920 px

/** Page 404 : l'illustration en fond, un voile sombre, et de quoi revenir à l'accueil. */
export default function PageIntrouvable() {
  return (
    <main className="erreur-404">
      <img className="erreur-404__fond" src={illustration} alt="" aria-hidden="true" />
      <div className="erreur-404__voile" aria-hidden="true" />

      <div className="erreur-404__contenu">
        <p className="erreur-404__code">404</p>
        <h1 className="erreur-404__titre">tu veux aller ou coquinou ?</h1>
        <p className="erreur-404__texte">Cette page n’existe pas (ou plus). Allez, on te ramène sur le droit chemin.</p>
        <Button variant="gold" href="/">Retour à l’accueil</Button>
      </div>
    </main>
  );
}
