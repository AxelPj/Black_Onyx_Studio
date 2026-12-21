import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// Pas de cache incrémental (R2) : les pages sont statiques, rien n'est régénéré après le build.
// shortcut: à ajouter (r2IncrementalCache + bucket R2) si une page utilise un jour revalidate ou revalidateTag
export default defineCloudflareConfig({});
