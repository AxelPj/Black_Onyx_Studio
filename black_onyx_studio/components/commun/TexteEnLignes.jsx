/**
 * Texte qui apparaît ligne par ligne au défilement (avec Apparitions.jsx).
 * Chaque mot est dans un <span class="mot"> ; Apparitions calcule sa ligne (selon la largeur de l'écran)
 * et chaque ligne part un peu après la précédente.
 *
 * Props
 *   as        balise (par défaut 'p')
 *   delai     délai avant la première ligne, ex. '150ms'
 *   children  le texte (une chaîne) ; une adresse e-mail devient un lien « mailto: » (ouvre l'envoi d'un mail),
 *             « \n » force un retour à la ligne
 */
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
