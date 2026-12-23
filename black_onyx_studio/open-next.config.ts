import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

// Les pages sont générées au build : on les sert telles quelles depuis les fichiers statiques du Worker.
// Sans ce cache, chaque visite (F5 compris) refaisait le rendu complet, ce qui dépassait la limite CPU
// du Worker (erreur Cloudflare 1102 → 500 / 503 au hasard).
// Ce cache ne régénère rien : à remplacer par r2IncrementalCache si une page utilise un jour revalidate.
export default defineCloudflareConfig({
  incrementalCache: staticAssetsIncrementalCache,
  enableCacheInterception: true,
});
