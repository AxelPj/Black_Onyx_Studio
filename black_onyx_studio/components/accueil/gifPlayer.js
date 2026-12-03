// Petit décodeur / lecteur de GIF dessiné dans un <canvas>.
// Le navigateur lit un GIF <img> avec sa propre horloge, qui dérive par rapport aux minuteurs
// de la page : ici c'est nous qui avançons les images, avec la même horloge que le remplissage.

/** Lit la structure du GIF (sans décompresser les images). */
export function parseGif(buffer) {
  const d = new Uint8Array(buffer);
  if (d[0] !== 0x47 || d[1] !== 0x49 || d[2] !== 0x46) throw new Error('Pas un GIF');

  const width = d[6] | (d[7] << 8);
  const height = d[8] | (d[9] << 8);
  const flags = d[10];
  let p = 13;
  let globalPalette = null;
  if (flags & 0x80) {
    const n = 3 * (1 << ((flags & 7) + 1));
    globalPalette = d.subarray(p, p + n);
    p += n;
  }

  const frames = [];
  let gce = { delay: 0, disposal: 0, trans: -1 };

  while (p < d.length) {
    const block = d[p++];

    if (block === 0x3b) break; // fin du fichier

    if (block === 0x21) {
      const label = d[p++];
      if (label === 0xf9) {
        const packed = d[p + 1];
        gce = {
          disposal: (packed >> 2) & 7,
          trans: packed & 1 ? d[p + 4] : -1,
          delay: (d[p + 2] | (d[p + 3] << 8)) * 10,
        };
      }
      p = skipSubBlocks(d, p);
      continue;
    }

    if (block === 0x2c) {
      const left = d[p] | (d[p + 1] << 8);
      const top = d[p + 2] | (d[p + 3] << 8);
      const w = d[p + 4] | (d[p + 5] << 8);
      const h = d[p + 6] | (d[p + 7] << 8);
      const packed = d[p + 8];
      p += 9;

      let palette = globalPalette;
      if (packed & 0x80) {
        const n = 3 * (1 << ((packed & 7) + 1));
        palette = d.subarray(p, p + n);
        p += n;
      }

      const minCodeSize = d[p++];
      let total = 0;
      for (let q = p; d[q]; q += d[q] + 1) total += d[q];
      const data = new Uint8Array(total);
      let o = 0;
      let q = p;
      for (; d[q]; q += d[q] + 1) {
        data.set(d.subarray(q + 1, q + 1 + d[q]), o);
        o += d[q];
      }
      p = q + 1;

      frames.push({
        left, top, width: w, height: h, palette, minCodeSize, data,
        interlaced: Boolean(packed & 0x40),
        // Comme les navigateurs : un délai ≤ 10 ms est lu comme 100 ms.
        delay: gce.delay <= 10 ? 100 : gce.delay,
        disposal: gce.disposal,
        trans: gce.trans,
      });
      gce = { delay: 0, disposal: 0, trans: -1 };
      continue;
    }

    break; // bloc inconnu : on s'arrête là
  }

  return { width, height, frames };
}

function skipSubBlocks(d, p) {
  while (d[p]) p += d[p] + 1;
  return p + 1;
}

/** Décompression LZW des index de couleur d'une image. */
function lzw(minCodeSize, data, pixelCount) {
  const out = new Uint8Array(pixelCount);
  const clear = 1 << minCodeSize;
  const eoi = clear + 1;
  const prefix = new Uint16Array(4096);
  const suffix = new Uint8Array(4096);
  const stack = new Uint8Array(4097);
  for (let c = 0; c < clear; c++) suffix[c] = c;

  let codeSize = minCodeSize + 1;
  let codeMask = (1 << codeSize) - 1;
  let avail = clear + 2;
  let prev = -1;
  let firstChar = 0;
  let bitBuf = 0;
  let bitCnt = 0;
  let pos = 0;
  let op = 0;

  while (op < pixelCount) {
    while (bitCnt < codeSize) {
      if (pos >= data.length) return out;
      bitBuf |= data[pos++] << bitCnt;
      bitCnt += 8;
    }
    let code = bitBuf & codeMask;
    bitBuf >>>= codeSize;
    bitCnt -= codeSize;

    if (code === clear) {
      codeSize = minCodeSize + 1;
      codeMask = (1 << codeSize) - 1;
      avail = clear + 2;
      prev = -1;
      continue;
    }
    if (code === eoi) break;

    if (prev === -1) {
      out[op++] = suffix[code];
      prev = code;
      firstChar = code;
      continue;
    }

    const inCode = code;
    let sp = 0;
    if (code >= avail) {
      stack[sp++] = firstChar;
      code = prev;
    }
    while (code >= clear) {
      stack[sp++] = suffix[code];
      code = prefix[code];
    }
    firstChar = suffix[code];
    stack[sp++] = firstChar;

    if (avail < 4096) {
      prefix[avail] = prev;
      suffix[avail] = firstChar;
      avail++;
      if ((avail & codeMask) === 0 && avail < 4096) {
        codeSize++;
        codeMask = (1 << codeSize) - 1;
      }
    }
    prev = inCode;

    while (sp > 0 && op < pixelCount) out[op++] = stack[--sp];
  }
  return out;
}

function frameToImageData(fr) {
  const n = fr.width * fr.height;
  const indices = lzw(fr.minCodeSize, fr.data, n);
  const image = new ImageData(fr.width, fr.height);
  const px = image.data;
  const pal = fr.palette;

  // Ordre des lignes (GIF entrelacé : 4 passes)
  let rows = null;
  if (fr.interlaced) {
    rows = [];
    for (const [start, step] of [[0, 8], [4, 8], [2, 4], [1, 2]]) {
      for (let y = start; y < fr.height; y += step) rows.push(y);
    }
  }

  for (let i = 0; i < n; i++) {
    const c = indices[i];
    if (c === fr.trans) continue;
    const y = rows ? rows[Math.floor(i / fr.width)] : Math.floor(i / fr.width);
    const k = (y * fr.width + (i % fr.width)) * 4;
    const j = c * 3;
    px[k] = pal[j];
    px[k + 1] = pal[j + 1];
    px[k + 2] = pal[j + 2];
    px[k + 3] = 255;
  }
  return image;
}

/**
 * Lecteur : `drawUntil(ms)` dessine toutes les images dont le début est passé.
 * Les images sont décompressées au moment de les afficher (peu de mémoire).
 */
export function createGifPlayer(gif, canvas) {
  canvas.width = gif.width;
  canvas.height = gif.height;
  const ctx = canvas.getContext('2d');
  const scratch = document.createElement('canvas');
  const sctx = scratch.getContext('2d');

  const starts = [];
  let t = 0;
  for (const f of gif.frames) {
    starts.push(t);
    t += f.delay;
  }

  let next = 0;
  let previous = null;
  let saved = null;

  function drawFrame(fr) {
    // On efface / restaure l'image précédente selon sa méthode de disposition
    if (previous?.disposal === 2) {
      ctx.clearRect(previous.left, previous.top, previous.width, previous.height);
    } else if (previous?.disposal === 3 && saved) {
      ctx.putImageData(saved, previous.left, previous.top);
    }
    saved = fr.disposal === 3 ? ctx.getImageData(fr.left, fr.top, fr.width, fr.height) : null;

    scratch.width = fr.width;
    scratch.height = fr.height;
    sctx.putImageData(frameToImageData(fr), 0, 0);
    ctx.drawImage(scratch, fr.left, fr.top); // dessin par-dessus : la transparence est respectée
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
