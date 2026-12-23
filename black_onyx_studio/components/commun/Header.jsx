'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useI18n } from '@/lib/useI18n';
import { lien as lienLangue, sansLangue } from '@/lib/i18n';
import { usePathname } from 'next/navigation';
import { pulser } from './Button';
import '@fontsource/pixelify-sans/600.css';
import './header.css';

const LOGO_BLANC = '/logo/logo-white.webp';
const ICONE = '/logo/icon.webp';

// Taille du texte du menu : la plus grande qui tient sur une ligne, entre ces deux valeurs.
// En dessous du minimum, le menu passe en bouton « Menu ».
const MENU_MAX_PX = 18;
const MENU_MIN_PX = 13;

// Pages du menu (libellés : entete.liens des dictionnaires)
const PAGES = [['accueil', '/'], ['studio', '/studio'], ['jeux', '/dawnfall']];
// Bouton de langue : libellé écrit dans la langue proposée (pas traduit)
const AUTRE_LANGUE = { fr: { code: 'en', aria: 'Read this page in English' }, en: { code: 'fr', aria: 'Lire cette page en français' } };

export default function RpgCursorHeader({ liens: liensFournis = null, lienActif = undefined, logo = LOGO_BLANC, icone = ICONE, couleurCadre = '#D3A068' }) {
  const { t, lien } = useI18n();
  const liens = liensFournis ?? PAGES.map(([cle, chemin]) => ({ libelle: t.entete.liens[cle], adresse: lien(chemin) }));
  const refRacine = useRef(null);
  const refPanneau = useRef(null);
  const refEmbleme = useRef(null);
  const refLangue = useRef(null);
  const refPetite = useRef(null);
  const refGrande = useRef(null);
  const ajustement = useTailleMenu({ refPanneau, refEmbleme, refLangue, refPetite, refGrande }, liens);
  const panneau = { refPanneau, refEmbleme, refLangue, liens, lienActif, logo, icone, ajustement };

  usePublierHauteur(refRacine);

  return (
    <div ref={refRacine} className={`entete ${ajustement.compact ? 'est-compact' : ''}`} style={{ '--entete-couleur-cadre': couleurCadre }}>
      <Mesures refPetite={refPetite} refGrande={refGrande} liens={liens} />
      <div className="entete__cadre coins-pixel">
        <div className="entete__filet coins-pixel">
          <Panneau {...panneau} />
        </div>
      </div>
    </div>
  );
}

function Panneau({ refPanneau, refEmbleme, refLangue, liens, lienActif, logo, icone, ajustement }) {
  const chemin = usePathname();
  const { t, lien } = useI18n();
  const [ouvert, setOuvert] = useState(false);
  const page = sansLangue(lienActif ?? chemin ?? '/');

  return (
    <header ref={refPanneau} className="entete__panneau coins-pixel">
      <Link href={lien('/')} className="entete__marque" aria-label={t.commun.accueilAria}>
        <img src={logo} alt="Black Onyx Studio" />
      </Link>

      <img ref={refEmbleme} className="entete__embleme" src={icone} alt="" aria-hidden="true" />
      <BoutonMenu ouvert={ouvert} basculer={() => setOuvert((o) => !o)} />
      <BoutonLangue refLangue={refLangue} page={page} />
      <MenuNav liens={liens} page={page} ouvert={ouvert} fermer={() => setOuvert(false)} ajustement={ajustement} />
    </header>
  );
}

function BoutonMenu({ ouvert, basculer }) {
  const { t } = useI18n();

  return (
    <button
      type="button"
      className="entete__bouton-menu"
      aria-expanded={ouvert}
      aria-controls="entete__nav"
      onClick={(e) => {
        pulserLibelle(e);
        basculer();
      }}
      onAnimationEnd={finPulsation}
    >
      <CurseurPixel />
      <span className="entete__libelle">{ouvert ? t.entete.fermer : t.entete.menu}</span>
    </button>
  );
}

// Langue : la même page dans l'autre langue (français sans préfixe, anglais sous /en)
function BoutonLangue({ refLangue, page }) {
  const { langue } = useI18n();
  const autre = AUTRE_LANGUE[langue];

  return (
    <Link ref={refLangue} href={lienLangue(page, autre.code)} className="entete__langue" hrefLang={autre.code} aria-label={autre.aria} title={autre.aria}>
      <span className={langue === 'fr' ? 'est-active' : undefined}>FR</span>
      <span aria-hidden="true">/</span>
      <span className={langue === 'en' ? 'est-active' : undefined}>EN</span>
    </Link>
  );
}

function MenuNav({ liens, page, ouvert, fermer, ajustement }) {
  const { t } = useI18n();
  const [survole, setSurvole] = useState(null);
  const indiceCourant = liens.findIndex((l) => sansLangue(l.adresse) === page);
  const selectionne = survole ?? Math.max(0, indiceCourant); // le curseur reste sur le 1er lien si aucune page ne correspond

  return (
    <nav
      id="entete__nav"
      className={`entete__nav ${ouvert ? 'est-ouvert' : ''}`}
      aria-label={t.entete.navAria}
      style={ajustement.compact ? undefined : { fontSize: ajustement.taille }}
      onMouseLeave={() => setSurvole(null)}
    >
      {liens.map((l, i) => (
        <LienMenu key={l.adresse} lien={l} selectionne={i === selectionne} courant={i === indiceCourant}
          survoler={(actif) => setSurvole(actif ? i : null)} fermer={fermer} />
      ))}
    </nav>
  );
}

function LienMenu({ lien, selectionne, courant, survoler, fermer }) {
  return (
    <Link
      href={lien.adresse}
      className={`entete__lien ${selectionne ? 'est-selectionne' : ''}`}
      aria-current={courant ? 'page' : undefined}
      onMouseEnter={() => survoler(true)}
      onFocus={() => survoler(true)}
      onBlur={() => survoler(false)}
      onClick={(e) => {
        pulserLibelle(e);
        fermer();
      }}
      onAnimationEnd={finPulsation}
    >
      <span className="entete__place-curseur">{selectionne && <CurseurPixel />}</span>
      <span className="entete__libelle">{lien.libelle}</span>
    </Link>
  );
}

// Copies invisibles des libellés à 10 px et 110 px, pour mesurer leur largeur
function Mesures({ refPetite, refGrande, liens }) {
  return (
    <div className="entete__boite-mesure">
      <LigneMesure refLigne={refPetite} liens={liens} taille={10} />
      <LigneMesure refLigne={refGrande} liens={liens} taille={110} />
    </div>
  );
}

function LigneMesure({ refLigne, liens, taille }) {
  return (
    <div ref={refLigne} className="entete__mesure" style={{ fontSize: taille }} aria-hidden="true">
      {liens.map((l) => (
        <span key={l.adresse} className="entete__lien">
          <span className="entete__place-curseur" />
          {l.libelle}
        </span>
      ))}
    </div>
  );
}

function CurseurPixel() {
  return (
    <svg className="entete__curseur" width="20" height="18" viewBox="0 0 386.92 349.41" fill="currentColor" aria-hidden="true">
      {/* Losange + chevron : la flèche du studio, couleur posée en CSS */}
      <polygon points="130.53 0 130.53 102.25 236.86 174.7 130.53 247.16 130.53 349.41 386.92 174.7 130.53 0" />
      <polygon points="79.82 236.3 0 174.7 79.82 113.11 159.65 174.7 79.82 236.3" />
    </svg>
  );
}

// Pulsation au clic (même effet que les boutons de la page, aux couleurs du header)
function pulserLibelle(e) {
  pulser(e.currentTarget.querySelector('.entete__libelle'));
}

function finPulsation(e) {
  e.target.classList.remove('est-en-pulsation');
}

// Mesure la largeur réelle des libellés (deux copies invisibles à 10 px et 110 px :
// on en déduit la part qui grandit avec le texte et la part fixe — curseurs, marges),
// puis calcule la taille qui tient dans la colonne à droite de l'icône.
function useTailleMenu(refs, liens) {
  const [ajustement, setAjustement] = useState({ taille: MENU_MAX_PX, compact: false });

  useLayoutEffect(() => suivreTailleMenu(refs, setAjustement), [refs, liens]);
  return ajustement;
}

function suivreTailleMenu({ refPanneau, refEmbleme, refLangue, refPetite, refGrande }, setAjustement) {
  const panneau = refPanneau.current;
  const embleme = refEmbleme.current;
  const petite = refPetite.current;
  const grande = refGrande.current;
  const mettreAJour = () => {
    const taille = tailleQuiTient(panneau, embleme, refLangue.current, petite, grande);

    setAjustement((avant) => nouvelAjustement(avant, taille));
  };

  if (!panneau || !embleme || !petite || !grande) {
    return undefined;
  }
  const observateur = new ResizeObserver(mettreAJour);

  mettreAJour();
  observateur.observe(panneau);
  document.fonts?.ready.then(mettreAJour); // la police pixel change la largeur une fois chargée
  return () => observateur.disconnect();
}

function tailleQuiTient(panneau, embleme, langue, petite, grande) {
  const style = getComputedStyle(panneau);
  const interieur = panneau.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
  const ecart = parseFloat(style.columnGap) || 0;
  // colonne de droite, moins la place du bouton FR / EN (le menu se décale à sa gauche)
  const colonne = (interieur - embleme.offsetWidth - 2 * ecart) / 2 - (langue?.offsetWidth ?? 0) - ecart;
  const parPx = (grande.scrollWidth - petite.scrollWidth) / 100;
  const fixe = petite.scrollWidth - 10 * parPx;

  return Math.floor((colonne - fixe - 4) / parPx);
}

function nouvelAjustement(avant, taille) {
  const suivant = taille < MENU_MIN_PX
    ? { taille: MENU_MIN_PX, compact: true }
    : { taille: Math.min(MENU_MAX_PX, taille), compact: false };

  return avant.taille === suivant.taille && avant.compact === suivant.compact ? avant : suivant;
}

// Publie la hauteur du header (--hauteur-entete) : une section peut ainsi remonter sous le header
// pour que son fond passe derrière (ex. le remplissage orangé de l'intro, voir accueil.css).
function usePublierHauteur(refRacine) {
  useLayoutEffect(() => {
    const racine = refRacine.current;
    const publier = () => document.documentElement.style.setProperty('--hauteur-entete', `${racine.offsetHeight}px`);

    if (!racine) {
      return undefined;
    }
    const observateur = new ResizeObserver(publier);

    publier();
    observateur.observe(racine);
    return () => observateur.disconnect();
  }, [refRacine]);
}
