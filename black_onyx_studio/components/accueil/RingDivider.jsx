const traits = '/accueil/anneau-traits.webp';
const etoileCentre = '/accueil/anneau-etoile-centre.webp';
const etoileDroite = '/accueil/anneau-etoile-droite.webp';
const etoileGauche = '/accueil/anneau-etoile-gauche.webp';

// Contour de l'arc (repris du haut du cercle de l'icône), étiré sur 1440 × 270.
const ARC = 'M-10 270.0 L0 270.0 L0 270.0 L10 258.9 L20 248.5 L30 238.8 L40 229.5 L50 220.7 L60 212.3 L70 204.2 L80 196.4 L90 189.0 L100 181.7 L110 174.8 L120 168.0 L130 161.5 L140 155.2 L150 149.0 L160 143.1 L170 137.3 L180 131.7 L190 126.3 L200 121.1 L210 115.9 L220 111.0 L230 106.2 L240 101.5 L250 96.9 L260 92.5 L270 88.2 L280 84.1 L290 80.0 L300 76.1 L310 72.3 L320 68.6 L330 65.1 L340 61.6 L350 58.3 L360 55.0 L370 51.9 L380 48.8 L390 45.9 L400 43.1 L410 40.3 L420 37.7 L430 35.2 L440 32.7 L450 30.4 L460 28.1 L470 26.0 L480 23.9 L490 21.9 L500 20.0 L510 18.2 L520 16.5 L530 14.9 L540 13.3 L550 11.9 L560 10.5 L570 9.2 L580 8.0 L590 6.9 L600 5.9 L610 4.9 L620 4.1 L630 3.3 L640 2.6 L650 2.0 L660 1.5 L670 1.0 L680 0.7 L690 0.4 L700 0.2 L710 0.0 L720 0.0 L730 0.0 L740 0.2 L750 0.4 L760 0.7 L770 1.0 L780 1.5 L790 2.0 L800 2.6 L810 3.3 L820 4.1 L830 4.9 L840 5.9 L850 6.9 L860 8.0 L870 9.2 L880 10.5 L890 11.9 L900 13.3 L910 14.9 L920 16.5 L930 18.2 L940 20.0 L950 21.9 L960 23.9 L970 26.0 L980 28.1 L990 30.4 L1000 32.7 L1010 35.2 L1020 37.7 L1030 40.3 L1040 43.1 L1050 45.9 L1060 48.8 L1070 51.9 L1080 55.0 L1090 58.3 L1100 61.6 L1110 65.1 L1120 68.6 L1130 72.3 L1140 76.1 L1150 80.0 L1160 84.1 L1170 88.2 L1180 92.5 L1190 96.9 L1200 101.5 L1210 106.2 L1220 111.0 L1230 115.9 L1240 121.1 L1250 126.3 L1260 131.7 L1270 137.3 L1280 143.1 L1290 149.0 L1300 155.2 L1310 161.5 L1320 168.0 L1330 174.8 L1340 181.7 L1350 189.0 L1360 196.4 L1370 204.2 L1380 212.3 L1390 220.7 L1400 229.5 L1410 238.8 L1420 248.5 L1430 258.9 L1440 270.0 L1450 270.0 L1450 370 L-10 370 Z';

// Aplatissement de l'arc : 1 = arc d'origine, plus petit = moins arrondi (hauteur de l'arc × FLATTEN).
// Les étoiles gardent leurs proportions et suivent l'arc.
const FLATTEN = 0.65; // si tu le changes, mets à jour la marge de .communaute__contenu dans accueil.css
const H = 270;
const TOP = H * (1 - FLATTEN); // l'arc aplati commence plus bas : le viewBox démarre là
const flatY = (y, h) => TOP + FLATTEN * (y + h / 2) - h / 2; // position d'une étoile (centre suivi sur l'arc)


/**
 * Anneau noir de séparation, sur toute la largeur.
 * Le noir monte en arc ; les côtés restent transparents
 * (on voit le fond de la section du dessus, ex. la vidéo DawnFall).
 *
 * Props
 *   flip   true = arc retourné (le noir descend depuis le haut)
 *   color  couleur de l'arc (par défaut #000, comme la section du dessous)
 */
export default function RingDivider({ flip = false, color = '#000', className = '' }) {
  return (
    <div className={`arche ${className}`} aria-hidden="true">
      <svg viewBox={`0 ${TOP} 1440 ${H - TOP}`} style={flip ? { transform: 'scaleY(-1)' } : undefined}>
        <g transform={`translate(0 ${TOP}) scale(1 ${FLATTEN})`}>
          <path d={ARC} fill={color} />
          <image href={traits} x="74.3" y="7.0" width="1305.5" height="259.2" preserveAspectRatio="none" />
        </g>
        <image href={etoileCentre} x="695.0" y={flatY(30.0, 69.7)} width="50.5" height="69.7" />
        <image href={etoileDroite} x="1264.7" y={flatY(201.3, 37.8)} width="48.1" height="37.8" />
        <image href={etoileGauche} x="127.6" y={flatY(201.5, 37.3)} width="47.8" height="37.3" />
      </svg>
    </div>
  );
}
