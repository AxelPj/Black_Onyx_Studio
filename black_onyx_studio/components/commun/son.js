// Petits sons du site (fichiers dans public/audio).
const cache = new Map();

// La promesse échoue si le navigateur bloque le son (tant que l'utilisateur n'a pas cliqué sur la page).
export function jouerSon(src, volume = 1) {
  if (typeof window === 'undefined') return Promise.resolve();
  let audio = cache.get(src);
  if (!audio) {
    audio = new Audio(src);
    audio.preload = 'auto';
    cache.set(src, audio);
  }
  audio.volume = volume;
  audio.currentTime = 0;
  return audio.play();
}
