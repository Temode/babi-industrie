import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { carteDe, choisirALire, COLONNES_CARTE, pageDe, rubriqueDe, type Article, type Ingredient, type Page } from "./articles";

/* Lecture publique : seuls les articles publiés sont visibles sans connexion. */
export function clientPublic() {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  return createClient<Database>(process.env["SUPABASE_URL"]!, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) h.delete("Authorization");
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
}

async function cartesPubliees(sb: ReturnType<typeof clientPublic>, limite: number): Promise<Article[]> {
  const { data, error } = await sb.from("articles").select(COLONNES_CARTE).eq("statut", "publie")
    .order("date_parution", { ascending: false }).order("id").limit(limite);
  if (error) throw new Error("Lecture du journal impossible");
  return data.map(carteDe);
}

export type Journal = { cartes: Article[]; recette: { personnes: string; difficulte: string; ingredients: Ingredient[] } | null };
export async function chargerJournal(): Promise<Journal> {
  const sb = clientPublic();
  const [cartes, semaine] = await Promise.all([
    cartesPubliees(sb, 200),
    sb.from("articles").select("*").eq("statut", "publie").eq("recette_semaine", true).maybeSingle(),
  ]);
  if (semaine.error) throw new Error("Lecture du journal impossible");
  const page = semaine.data ? pageDe(semaine.data) : undefined;
  const recette = semaine.data
    ? { personnes: semaine.data.personnes, difficulte: semaine.data.difficulte, ingredients: page?.gabarit === "recette" ? page.ingredients : [] }
    : null;
  return { cartes, recette };
}

export type ArticleComplet = { page: Page; carte: Article; aLire: Article[] };
export async function chargerArticle(slug: string): Promise<ArticleComplet | null> {
  const sb = clientPublic();
  const { data, error } = await sb.from("articles").select("*").eq("slug", slug).eq("statut", "publie").maybeSingle();
  if (error) throw new Error("Lecture de l’article impossible");
  const page = data ? pageDe(data) : undefined;
  if (!data || !page) return null;
  const cartes = await cartesPubliees(sb, 60);
  return { page, carte: carteDe(data), aLire: choisirALire(cartes, slug, rubriqueDe(data.rubrique)) };
}
