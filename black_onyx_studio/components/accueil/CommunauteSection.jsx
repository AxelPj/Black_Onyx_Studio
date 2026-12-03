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
    <section id="recrutement" className="bo-commu" aria-labelledby="com-t">
      <div className="bo-commu__inner">
        <div className="bo-commu__col">
          <p className="bo-kick">Communauté</p>
          <h2 id="com-t" className="bo-commu__title">Suivez l’aventure avec nous</h2>
          <p className="bo-commu__text">Rejoignez la communauté pour échanger avec l’équipe et ne rien manquer de nos projets.</p>
          <Button variant="gold" size="sm" href={discord}>Rejoindre le Discord</Button>
        </div>
        <div className="bo-commu__col">
          <p className="bo-kick">Recrutement</p>
          <h2 className="bo-commu__title">Vous êtes artiste ?</h2>
          <p className="bo-commu__text">{jobsText}</p>
          <Button variant="gold" size="sm" href={jobs}>Voir les postes</Button>
        </div>
      </div>
    </section>
  );
}
