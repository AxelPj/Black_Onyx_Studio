import Button from '../commun/Button';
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
          <h2 id="com-t" className="communaute__titre">Suivez l’aventure avec nous</h2>
          <p className="communaute__texte">Rejoignez la communauté pour échanger avec l’équipe et ne rien manquer de nos projets.</p>
          <Button variant="gold" size="sm" href={discord}>Rejoindre le Discord</Button>
        </div>
        <div className="communaute__colonne">
          <h2 className="communaute__titre">Vous êtes artiste ?</h2>
          <p className="communaute__texte">{jobsText}</p>
          <Button variant="gold" size="sm" href={jobs}>Voir les postes</Button>
        </div>
      </div>
    </section>
  );
}
