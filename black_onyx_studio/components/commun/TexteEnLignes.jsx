/**
 * Texte qui apparaît ligne par ligne au défilement (avec Apparitions.jsx).
 * Chaque mot est dans un <span class="mot"> ; Apparitions calcule sa ligne (selon la largeur de l'écran)
 * et chaque ligne part un peu après la précédente.
 *
 * Props
 *   as        balise (par défaut 'p')
 *   delai     délai avant la première ligne, ex. '150ms'
 *   children  le texte (une chaîne)
 */
export default function TexteEnLignes({ as: Balise = 'p', className = '', delai, children }) {
  const mots = String(children).split(/\s+/).filter(Boolean);
  return (
    <Balise className={`apparition apparition--lignes ${className}`} style={delai ? { '--delai': delai } : undefined}>
      {mots.map((mot, i) => (
        <span key={i}>
          <span className="mot">{mot}</span>
          {i < mots.length - 1 ? ' ' : null}
        </span>
      ))}
    </Balise>
  );
}
