import { queryOptions, type QueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { COLONNES_CARTE, carteDe } from "./articles";

/* Lectures du back-office : faites dans le navigateur avec la session du membre, les règles d’accès s’appliquent. */
export const listeAdminQuery = queryOptions({
  queryKey: ["admin", "articles"],
  queryFn: async () => {
    const { data, error } = await supabase.from("articles")
      .select("id,slug,titre,titre_rouge,rubrique,date_parution,image_url,image_alt,statut,a_la_une,recette_semaine,a_page")
      .order("date_parution", { ascending: false }).order("id").limit(500);
    if (error) throw new Error("Lecture des articles impossible");
    return data;
  },
});

export const articleAdminQuery = (id: string) => queryOptions({
  queryKey: ["admin", "article", id],
  queryFn: async () => {
    const { data, error } = await supabase.from("articles").select("*").eq("id", id).maybeSingle();
    if (error) throw new Error("Lecture de l’article impossible");
    return data;
  },
});

export const cartesPublieesQuery = queryOptions({
  queryKey: ["admin", "cartes"],
  queryFn: async () => {
    const { data, error } = await supabase.from("articles").select(COLONNES_CARTE).eq("statut", "publie")
      .order("date_parution", { ascending: false }).order("id").limit(60);
    if (error) throw new Error("Lecture du journal impossible");
    return data.map(carteDe);
  },
});

export const equipeQuery = queryOptions({
  queryKey: ["admin", "equipe"],
  queryFn: async () => {
    const { data, error } = await supabase.from("equipe_membres").select("email,role,user_id,ajoute_le").order("ajoute_le").order("email");
    if (error) throw new Error("Lecture de l’équipe impossible");
    return data;
  },
});

/** Après une modification : le back-office et le site public relisent les articles. */
export function rafraichirArticles(queryClient: QueryClient) {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: ["admin"] }),
    queryClient.invalidateQueries({ queryKey: ["journal"] }),
    queryClient.invalidateQueries({ queryKey: ["article"] }),
  ]);
}
