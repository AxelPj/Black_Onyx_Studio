// Réseaux sociaux du studio : liens et icônes, partagés par le footer (StudioFooter.jsx)
// et le bloc « Suivez-nous » en bas de la section Studio de l'accueil (BandeReseaux.jsx).

// Réseaux du studio (Discord : lien d'invitation permanent, repris aussi par le bouton « Rejoindre le Discord »).
export const RESEAUX = [
  { reseau: 'discord', libelle: 'Discord', adresse: 'https://discord.gg/bCmrN3KVEE' },
  { reseau: 'instagram', libelle: 'Instagram', adresse: 'https://www.instagram.com/team.blackonyxstudio/' },
  { reseau: 'tiktok', libelle: 'TikTok', adresse: 'https://www.tiktok.com/@blackonyxstudio' },
  { reseau: 'reddit', libelle: 'Reddit', adresse: 'https://www.reddit.com/user/BlackOnyxStudio/' },
  { reseau: 'bluesky', libelle: 'Bluesky', adresse: 'https://bsky.app/profile/blackonyxstudio.bsky.social' },
  { reseau: 'x', libelle: 'X', adresse: 'https://x.com/StudioBlackOnyx' },
  { reseau: 'youtube', libelle: 'YouTube', adresse: 'https://www.youtube.com/@BlackOnyxStudio' },
  { reseau: 'twitch', libelle: 'Twitch', adresse: 'https://www.twitch.tv/blackonyxstudio' },
];

// Icônes du studio (public/reseaux/<réseau>.svg), affichées en masque : elles prennent la couleur du texte (survol compris).
export const ICONES_RESEAUX = Object.fromEntries(RESEAUX.map(({ reseau }) => [
  reseau,
  <span key={reseau} className="icone-reseau" style={{ '--icone': `url(/reseaux/${reseau}.svg)` }} aria-hidden="true" />,
]));
