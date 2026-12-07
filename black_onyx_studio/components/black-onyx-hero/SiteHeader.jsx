'use client';

const logoWhite = '/logo/logo-white.webp';
const logoBlack = '/logo/logo-black.webp';
const icon = '/logo/icon.webp';

/**
 * Header : logo à gauche, icône à la rose au centre, menu à droite.
 * `onColor`    = true quand la page est remplie de couleur (logo et liens passent en foncé).
 * `liquidLogo` = le logo reste blanc : c'est la copie `overlay` posée par-dessus qui le remplit de noir.
 * `overlay`    = copie décorative (logo noir seul, non interactive) utilisée par HeroBanner.
 */
export default function SiteHeader({
  onColor = false,
  liquidLogo = false,
  overlay = false,
  links = DEFAULT_LINKS,
  contactHref = '#contact',
}) {
  const dark = overlay || (onColor && !liquidLogo);
  return (
    <header
      className={`bo-header ${onColor ? 'is-on-color' : ''} ${overlay ? 'bo-header--overlay' : ''}`}
      inert={overlay || undefined}
    >
      <a href="/" className="bo-header__brand" aria-label="Black Onyx Studio — accueil">
        <img src={dark ? logoBlack : logoWhite} alt="Black Onyx Studio" />
      </a>

      <img className="bo-header__icon" src={icon} alt="" aria-hidden="true" />

      <nav className="bo-header__nav" aria-label="Navigation principale">
        {links.map((l) => (
          <a key={l.href} href={l.href} className="bo-header__link">{l.label}</a>
        ))}
        <a href={contactHref} className="bo-btn bo-btn--dark">Contact</a>
      </nav>
    </header>
  );
}

const DEFAULT_LINKS = [
  { label: 'Jeux', href: '#jeux' },
  { label: 'Le studio', href: '#studio' },
];
