// Réseaux sociaux du studio : liens et icônes, partagés par le footer (StudioFooter.jsx)
// et la bande « Suivez-nous » de l'accueil (BandeReseaux.jsx).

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

// Icônes Iconoir (https://iconoir.com, licence MIT), style trait.
export const ICONES_RESEAUX = {
  discord: (
    <svg width="22" height="22" aria-hidden="true" viewBox="0 0 24 24" strokeWidth="1.5" fill="none"><path d="M5.5 16C10.5 18.5 13.5 18.5 18.5 16" stroke="currentColor"  strokeLinecap="round" strokeLinejoin="round"/><path d="M15.5 17.5L16.5 19.5C16.5 19.5 20.6713 18.1717 22 16C22 15 22.5301 7.85339 19 5.5C17.5 4.5 15 4 15 4L14 6H12" stroke="currentColor"  strokeLinecap="round" strokeLinejoin="round"/><path d="M8.52832 17.5L7.52832 19.5C7.52832 19.5 3.35699 18.1717 2.02832 16C2.02832 15 1.49823 7.85339 5.02832 5.5C6.52832 4.5 9.02832 4 9.02832 4L10.0283 6H12.0283" stroke="currentColor"  strokeLinecap="round" strokeLinejoin="round"/><path d="M8.5 14C7.67157 14 7 13.1046 7 12C7 10.8954 7.67157 10 8.5 10C9.32843 10 10 10.8954 10 12C10 13.1046 9.32843 14 8.5 14Z" stroke="currentColor"  strokeLinecap="round" strokeLinejoin="round"/><path d="M15.5 14C14.6716 14 14 13.1046 14 12C14 10.8954 14.6716 10 15.5 10C16.3284 10 17 10.8954 17 12C17 13.1046 16.3284 14 15.5 14Z" stroke="currentColor"  strokeLinecap="round" strokeLinejoin="round"/></svg>
  ),
  x: (
    <svg width="22" height="22" aria-hidden="true" viewBox="0 0 24 24" strokeWidth="1.5" fill="none"><path d="M16.8198 20.7684L3.75317 3.96836C3.44664 3.57425 3.72749 3 4.22678 3H6.70655C6.8917 3 7.06649 3.08548 7.18016 3.23164L20.2468 20.0316C20.5534 20.4258 20.2725 21 19.7732 21H17.2935C17.1083 21 16.9335 20.9145 16.8198 20.7684Z" stroke="currentColor" strokeWidth="1.5"/><path d="M20 3L4 21" stroke="currentColor" strokeLinecap="round"/></svg>
  ),
  instagram: (
    <svg width="22" height="22" aria-hidden="true" strokeWidth="1.5" viewBox="0 0 24 24" fill="none"><path d="M12 16C14.2091 16 16 14.2091 16 12C16 9.79086 14.2091 8 12 8C9.79086 8 8 9.79086 8 12C8 14.2091 9.79086 16 12 16Z" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"/><path d="M3 16V8C3 5.23858 5.23858 3 8 3H16C18.7614 3 21 5.23858 21 8V16C21 18.7614 18.7614 21 16 21H8C5.23858 21 3 18.7614 3 16Z" stroke="currentColor" strokeWidth="1.5"/><path d="M17.5 6.51L17.51 6.49889" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"/></svg>
  ),
  youtube: (
    <svg width="22" height="22" aria-hidden="true" strokeWidth="1.5" viewBox="0 0 24 24" fill="none"><path d="M14 12L10.5 14V10L14 12Z" fill="currentColor" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"/><path d="M2 12.7075V11.2924C2 8.39705 2 6.94939 2.90549 6.01792C3.81099 5.08645 5.23656 5.04613 8.08769 4.96549C9.43873 4.92728 10.8188 4.8999 12 4.8999C13.1812 4.8999 14.5613 4.92728 15.9123 4.96549C18.7634 5.04613 20.189 5.08645 21.0945 6.01792C22 6.94939 22 8.39705 22 11.2924V12.7075C22 15.6028 22 17.0505 21.0945 17.9819C20.189 18.9134 18.7635 18.9537 15.9124 19.0344C14.5613 19.0726 13.1812 19.1 12 19.1C10.8188 19.1 9.43867 19.0726 8.0876 19.0344C5.23651 18.9537 3.81097 18.9134 2.90548 17.9819C2 17.0505 2 15.6028 2 12.7075Z" stroke="currentColor" strokeWidth="1.5"/></svg>
  ),
  tiktok: (
    <svg width="22" height="22" aria-hidden="true" strokeWidth="1.5" viewBox="0 0 24 24" fill="none"><path d="M21 8V16C21 18.7614 18.7614 21 16 21H8C5.23858 21 3 18.7614 3 16V8C3 5.23858 5.23858 3 8 3H16C18.7614 3 21 5.23858 21 8Z" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"/><path d="M10 12C8.34315 12 7 13.3431 7 15C7 16.6569 8.34315 18 10 18C11.6569 18 13 16.6569 13 15V6C13.3333 7 14.6 9 17 9" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"/></svg>
  ),
  // Reddit, Bluesky, Twitch : dessinés dans le même style (trait 1,5, grille 24)
  reddit: (
    <svg width="22" height="22" aria-hidden="true" strokeWidth="1.5" viewBox="0 0 24 24" fill="none"><path d="M12 20.5C16.4183 20.5 20 17.8137 20 14.5C20 11.1863 16.4183 8.5 12 8.5C7.58172 8.5 4 11.1863 4 14.5C4 17.8137 7.58172 20.5 12 20.5Z" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"/><path d="M5.4 11.2A2 2 0 1 1 7.6 8.9" stroke="currentColor" strokeLinecap="round"/><path d="M18.6 11.2A2 2 0 1 0 16.4 8.9" stroke="currentColor" strokeLinecap="round"/><path d="M12 8.5L13.5 3.5L17 4.5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"/><path d="M18.5 6C19.3284 6 20 5.32843 20 4.5C20 3.67157 19.3284 3 18.5 3C17.6716 3 17 3.67157 17 4.5C17 5.32843 17.6716 6 18.5 6Z" stroke="currentColor"/><path d="M9 14H9.01M15 14H15.01" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/><path d="M9.5 17C11 18 13 18 14.5 17" stroke="currentColor" strokeLinecap="round"/></svg>
  ),
  bluesky: (
    <svg width="22" height="22" aria-hidden="true" strokeWidth="1.5" viewBox="0 0 24 24" fill="none"><path d="M12 11.2C10.9 9 7.8 4.9 5 3.5C3.4 2.7 2.5 3.1 2.5 5.1C2.5 6.1 3 9.3 3.4 10.1C4.4 12.7 7.1 13.4 9.6 13C5.9 13.6 2.7 15 6.9 20C10.8 24 12.3 19.1 12 17.7C11.7 19.1 13.2 24 17.1 20C21.3 15 18.1 13.6 14.4 13C16.9 13.4 19.6 12.7 20.6 10.1C21 9.3 21.5 6.1 21.5 5.1C21.5 3.1 20.6 2.7 19 3.5C16.2 4.9 13.1 9 12 11.2Z" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"/></svg>
  ),
  twitch: (
    <svg width="22" height="22" aria-hidden="true" strokeWidth="1.5" viewBox="0 0 24 24" fill="none"><path d="M3.5 3.5V17.5H8V21L11.5 17.5H15L20.5 12V3.5H3.5Z" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"/><path d="M11 7.5V11.5M16 7.5V11.5" stroke="currentColor" strokeLinecap="round"/></svg>
  ),
};
