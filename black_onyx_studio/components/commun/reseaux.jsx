// Réseaux sociaux du studio : liens et icônes, partagés par le footer (StudioFooter.jsx)
// et le bloc « Suivez-nous » en bas de la section Studio de l'accueil (BandeReseaux.jsx).

// Réseaux du studio (Discord : lien d'invitation permanent, repris aussi par le bouton « Rejoindre le Discord »).
export const RESEAUX = [
  { network: 'discord', label: 'Discord', href: 'https://discord.gg/bCmrN3KVEE' },
  { network: 'instagram', label: 'Instagram', href: 'https://www.instagram.com/team.blackonyxstudio/' },
  { network: 'tiktok', label: 'TikTok', href: 'https://www.tiktok.com/@blackonyxstudio' },
  { network: 'reddit', label: 'Reddit', href: 'https://www.reddit.com/user/BlackOnyxStudio/' },
  { network: 'bluesky', label: 'Bluesky', href: 'https://bsky.app/profile/blackonyxstudio.bsky.social' },
  { network: 'x', label: 'X', href: 'https://x.com/StudioBlackOnyx' },
  { network: 'youtube', label: 'YouTube', href: 'https://www.youtube.com/@BlackOnyxStudio' },
  { network: 'twitch', label: 'Twitch', href: 'https://www.twitch.tv/blackonyxstudio' },
];

// Icônes du studio (public/reseaux/<réseau>.svg), affichées en masque : elles prennent la couleur du texte (survol compris).
export const ICONES_RESEAUX = Object.fromEntries(RESEAUX.map(({ network }) => [
  network,
  <span key={network} className="icone-reseau" style={{ '--icone': `url(/reseaux/${network}.svg)` }} aria-hidden="true" />,
]));
