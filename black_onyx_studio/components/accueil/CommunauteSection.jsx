import Button from '../commun/Button';
import TexteEnLignes from '../commun/TexteEnLignes';
/**
 * Section 4 — Communauté et recrutement (fond noir, version compacte).
 */
export default function CommunauteSection({
  discord = '#',
  jobs = '#',
  jobsText = '[Une phrase sur les profils que le studio recherche]',
}) {
  return (
    <section id="recrutement" className="communaute" aria-labelledby="com-t">
      <div className="communaute__contenu">
        <div className="communaute__colonne">
          <h2 id="com-t" className="communaute__titre apparition">Suivez l’aventure avec nous</h2>
          <TexteEnLignes className="communaute__texte" delai="120ms">Rejoignez la communauté pour échanger avec l’équipe et ne rien manquer de nos projets.</TexteEnLignes>
          <div className="apparition" style={{ '--delai': '400ms' }}><Button variant="gold" size="sm" href={discord}>Rejoindre le Discord</Button></div>
        </div>
        <div className="communaute__colonne">
          <h2 className="communaute__titre apparition" style={{ '--delai': '150ms' }}>Vous êtes artiste ?</h2>
          <TexteEnLignes className="communaute__texte" delai="270ms">{jobsText}</TexteEnLignes>
          <div className="apparition" style={{ '--delai': '550ms' }}><Button variant="gold" size="sm" href={jobs}>Voir les postes</Button></div>
        </div>
      </div>
    </section>
  );
}
