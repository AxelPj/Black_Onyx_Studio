import type { Metadata } from "next";
import type { ReactNode } from "react";
import RingDivider from "@/components/accueil/RingDivider";
import { estLangue, textes, type Langue } from "@/lib/i18n";
import { alternates } from "@/lib/seo";
import fr from "@/dictionaries/mentions/fr.json";
import en from "@/dictionaries/mentions/en.json";
import "./mentions-legales.css";

// Textes des mentions légales : dictionaries/mentions/{fr,en}.json (chargés ici seulement, pas dans les autres pages)
const MENTIONS = { fr, en };
const EMAIL = "Team@blackonyxstudio.com"; // contact du studio (le même que la section Communauté)

const langue = (l: string): Langue => (estLangue(l) ? l : "fr");

export async function generateMetadata({ params }: PageProps<"/[lang]/mentions-legales">): Promise<Metadata> {
  const l = langue((await params).lang);
  const t = textes(l).meta;
  return { title: t.mentions, description: t.mentionsDescription, alternates: alternates("/mentions-legales", l) };
}

// Petit balisage dans les textes du dico (DeepL le garde tel quel) :
// **gras**, [texte](https://…) pour un lien, [[à compléter]] surligné en rouge, `code`, {email} pour l'adresse du studio
function Riche({ texte }: { texte: string }) {
  const morceaux = texte.split(/(\*\*[^*]+\*\*|\[\[[^\]]+\]\]|\[[^\]]+\]\([^)]+\)|`[^`]+`|\{email\})/g);
  return morceaux.map((m, i): ReactNode => {
    if (m.startsWith("**")) return <strong key={i}>{m.slice(2, -2)}</strong>;
    if (m.startsWith("[[")) return <mark key={i} className="ml__a-completer">{m.slice(2, -2)}</mark>;
    if (m.startsWith("`")) return <code key={i}>{m.slice(1, -1)}</code>;
    if (m === "{email}") return <a key={i} href={`mailto:${EMAIL}`}>{EMAIL}</a>;
    const lien = m.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (lien) return <a key={i} href={lien[2]} target="_blank" rel="noopener noreferrer">{lien[1]}</a>;
    return m;
  });
}

export default async function MentionsLegales({ params }: PageProps<"/[lang]/mentions-legales">) {
  const t = MENTIONS[langue((await params).lang)];
  return (
    <main className="ml">
      <article className="ml__contenu">
        <h1 className="ml__titre">{t.titre}</h1>
        <p className="ml__maj">{t.maj}</p>

        <nav className="ml__sommaire" aria-label={t.sommaireAria}>
          {Object.entries(t.sommaire).map(([id, nom]) => <a key={id} href={`#${id}`}>{nom}</a>)}
        </nav>

        {t.sections.map((s) => (
          <section key={s.id} id={s.id}>
            <h2>{s.titre}</h2>
            {s.blocs.map((b, i) => (typeof b === "string"
              ? <p key={i}><Riche texte={b} /></p>
              : <ul key={i}>{b.liste.map((li, j) => <li key={j}><Riche texte={li} /></li>)}</ul>))}
          </section>
        ))}
      </article>
      <RingDivider className="arche-pied" />
    </main>
  );
}
