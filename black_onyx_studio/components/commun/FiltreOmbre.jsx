/**
 * Effet « ombragé » du site : sépia monochrome, repris de la diapo « Appendix ».
 * Chaque pixel garde sa luminosité et prend la teinte d'un dégradé linéaire
 * brun très foncé (#2b180a) → beige parchemin (#dbc0a6), mesuré sur la diapo.
 * À utiliser avec la classe .effet-ombre (app/globals.css) : filter: url(#filtre-ombre).
 * Le SVG est posé une seule fois, dans app/layout.tsx.
 */
export default function FiltreOmbre() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
      <filter id="filtre-ombre" colorInterpolationFilters="sRGB">
        {/* R = lum + 0,075 ; V = 0,955 × lum + 0,004 ; B = 0,886 × lum − 0,043 (lum = 0,299 R + 0,587 V + 0,114 B) */}
        <feColorMatrix
          type="matrix"
          values="0.299  0.587  0.114  0  0.075
                  0.2855 0.5606 0.1089 0  0.004
                  0.2649 0.5201 0.1010 0 -0.043
                  0      0      0      1  0"
        />
      </filter>
    </svg>
  );
}
