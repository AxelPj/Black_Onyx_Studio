// Chaque mot est dans un <span class="mot"> : Apparitions calcule sur quelle ligne il tombe (ça dépend de la largeur
// de l'écran) et chaque ligne arrive un peu après la précédente. Un e-mail dans le texte devient un lien, « \n » force un retour à la ligne.
const EMAIL = /^([^\s@]+@[^\s@]+\.[a-z]{2,})([.,;:!?)]*)$/i;

export default function TexteEnLignes({ as: Balise = 'p', className = '', delai, children }) {
  const lignes = String(children).split('\n').map((l) => l.split(/\s+/).filter(Boolean));
  return (
    <Balise className={`apparition apparition--lignes ${className}`} style={delai ? { '--delai': delai } : undefined}>
      {lignes.map((mots, l) => (
        <span key={l}>
          {l > 0 && <br />}
          {mots.map((mot, i) => (
            <span key={i}>
              <span className="mot">{lienEmail(mot)}</span>
              {i < mots.length - 1 ? ' ' : null}
            </span>
          ))}
        </span>
      ))}
    </Balise>
  );
}

// Adresse e-mail → lien mailto (la ponctuation collée à la fin reste hors du lien)
function lienEmail(mot) {
  const m = mot.match(EMAIL);
  if (!m) return mot;
  return <><a className="lien-email" href={`mailto:${m[1]}`}>{m[1]}</a>{m[2]}</>;
}
