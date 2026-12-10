// Petits sons du site (fichiers dans public/audio).
const cache = new Map();

/**
 * Joue un son depuis le début (un nouveau clic relance le son).
 * Renvoie la promesse de lecture : elle échoue si le navigateur bloque le son
 * (lecture automatique avant toute interaction de l'utilisateur).
 */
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
