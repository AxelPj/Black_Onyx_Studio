// Lecteur de GIF dessiné dans un <canvas> (décodage : gifuct-js).
// Le navigateur lit un GIF <img> avec sa propre horloge, qui dérive par rapport aux minuteurs
// de la page : ici c'est nous qui avançons les images, avec la même horloge que le remplissage.
import { decompressFrame, parseGIF } from 'gifuct-js';

// Les images sont décompressées seulement au moment de les afficher : ça évite de garder tout le GIF en mémoire.
export function parseGif(buffer) {
  const gif = parseGIF(buffer);
  const frames = gif.frames.filter((f) => f.image).map((raw) => {
    const d = raw.gce?.delay ?? 0; // en centièmes de seconde
    // Comme les navigateurs : un délai ≤ 10 ms est lu comme 100 ms.
    return { raw, delay: d <= 1 ? 100 : d * 10 };
  });
  return { width: gif.lsd.width, height: gif.lsd.height, gct: gif.gct, frames };
}

export function createGifPlayer(gif, canvas) {
  canvas.width = gif.width;
  canvas.height = gif.height;
  const ctx = canvas.getContext('2d');
  const scratch = document.createElement('canvas');
  const sctx = scratch.getContext('2d');

  const starts = [];
  let t = 0;
  for (const f of gif.frames) { starts.push(t); t += f.delay; }

  let next = 0;
  let previous = null; // { dims, disposalType }
  let saved = null;

  function drawFrame({ raw }) {
    const fr = decompressFrame(raw, gif.gct, true);
    const { left, top, width, height } = fr.dims;
    // On efface / restaure l'image précédente selon sa méthode de disposition
    if (previous?.disposalType === 2) {
      ctx.clearRect(previous.dims.left, previous.dims.top, previous.dims.width, previous.dims.height);
    } else if (previous?.disposalType === 3 && saved) {
      ctx.putImageData(saved, previous.dims.left, previous.dims.top);
    }
    saved = fr.disposalType === 3 ? ctx.getImageData(left, top, width, height) : null;

    scratch.width = width;
    scratch.height = height;
    sctx.putImageData(new ImageData(fr.patch, width, height), 0, 0);
    ctx.drawImage(scratch, left, top); // dessin par-dessus : la transparence est respectée
    previous = fr;
  }

  return {
    drawUntil(elapsed) {
      while (next < gif.frames.length && starts[next] <= elapsed) drawFrame(gif.frames[next++]);
    },
    reset() {
      ctx.clearRect(0, 0, gif.width, gif.height);
      next = 0;
      previous = null;
      saved = null;
    },
  };
}
