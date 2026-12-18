import { notFound } from "next/navigation";

// Cette route ne rend jamais rien (toujours 404) : on la sort de la validation « instant » de Next
export const instant = false;

// Toute adresse inconnue affiche la page 404 de la langue (app/[lang]/not-found.jsx)
export default function PageInconnue() {
  notFound();
}
