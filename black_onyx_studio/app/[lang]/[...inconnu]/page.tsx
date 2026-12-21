import { notFound } from "next/navigation";

// Toute adresse inconnue affiche la page 404 de la langue (app/[lang]/not-found.jsx)
export default function PageInconnue() {
  notFound();
}
