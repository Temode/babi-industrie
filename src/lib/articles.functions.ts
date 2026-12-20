import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { chargerArticle, chargerJournal } from "./articles.server";

/** Articles publiés du journal, du plus récent au plus ancien. */
export const lireJournal = createServerFn({ method: "GET" }).handler(async () => chargerJournal());

/** Page d’un article publié ; `null` s’il n’existe pas ou n’a pas encore de texte. */
export const lireArticle = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ slug: z.string().min(1).max(120) }).parse(d))
  .handler(async ({ data }) => chargerArticle(data.slug));
