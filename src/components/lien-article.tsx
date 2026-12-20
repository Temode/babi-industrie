import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Soon } from "@/components/site-layout";
import { pageDe } from "@/data/actualites";

/** Lien vers la page d’un article ; visible mais inactif tant que cette page n’existe pas. */
export function LienArticle({ id, className, decoratif = false, children }: { id: string; className?: string; decoratif?: boolean; children: ReactNode }) {
  if (!pageDe(id)) return <Soon {...(className ? { className } : {})}>{children}</Soon>;
  /* `decoratif` : doublon cliquable (photo) d’un lien déjà présent, ignoré au clavier et par les lecteurs d’écran. */
  return <Link to="/actualite/$slug" params={{ slug: id }} {...(className ? { className } : {})} {...(decoratif ? { tabIndex: -1, "aria-hidden": true } : {})}>{children}</Link>;
}
