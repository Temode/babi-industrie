import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Soon } from "@/components/site-layout";

/** Lien vers la page d’un article ; visible mais inactif tant que cette page n’existe pas (`actif` faux). */
export function LienArticle({ id, actif, className, decoratif = false, children }: { id: string; actif: boolean; className?: string; decoratif?: boolean; children: ReactNode }) {
  if (!actif) return <Soon {...(className ? { className } : {})}>{children}</Soon>;
  /* `decoratif` : doublon cliquable (photo) d’un lien déjà présent, ignoré au clavier et par les lecteurs d’écran. */
  return <Link to="/actualite/$slug" params={{ slug: id }} {...(className ? { className } : {})} {...(decoratif ? { tabIndex: -1, "aria-hidden": true } : {})}>{children}</Link>;
}
