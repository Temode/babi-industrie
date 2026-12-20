import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { listeAdminQuery, rafraichirArticles } from "@/lib/admin-articles";
import { formaterDate, titreComplet } from "@/lib/articles";

export const Route = createFileRoute("/_authenticated/admin/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(listeAdminQuery),
  component: Articles,
  errorComponent: () => <p role="alert" className="text-sm text-destructive">Les articles ne s’affichent pas. Rechargez la page dans un instant.</p>,
  notFoundComponent: () => <p>Page introuvable.</p>,
});

function Articles() {
  const { data: articles } = useSuspenseQuery(listeAdminQuery);
  const queryClient = useQueryClient();
  const fin = { onSuccess: () => rafraichirArticles(queryClient), onError: (e: Error) => { toast.error(e.message); } };

  const mettreUne = useMutation({
    mutationFn: async (id: string) => { const { error } = await supabase.rpc("article_mettre_a_la_une", { _id: id }); if (error) throw new Error(error.message); },
    ...fin,
  });
  const recetteSemaine = useMutation({
    mutationFn: async (id: string) => { const { error } = await supabase.rpc("article_recette_semaine", { _id: id }); if (error) throw new Error(error.message); },
    ...fin,
  });
  const supprimer = useMutation({
    mutationFn: async (id: string) => { const { error } = await supabase.from("articles").delete().eq("id", id); if (error) throw new Error("La suppression n’a pas abouti."); },
    ...fin,
  });

  return <>
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Articles</h1>
        <p className="mt-1 text-sm text-muted-foreground">Les articles publiés apparaissent sur la page Actualité, du plus récent au plus ancien.</p>
      </div>
      <Button asChild><Link to="/admin/articles/$id" params={{ id: "nouveau" }}>Nouvel article</Link></Button>
    </div>

    {articles.length === 0 ? <p className="mt-10 rounded-xl border bg-card p-8 text-center text-sm text-muted-foreground">Aucun article pour le moment.</p>
      : <ul className="mt-6 divide-y rounded-xl border bg-card" data-testid="liste-articles">
        {articles.map(a => <li key={a.id} className="grid grid-cols-[minmax(0,1fr)] items-center gap-4 p-4 md:grid-cols-[72px_minmax(0,1fr)_auto]">
          <div className="hidden h-14 w-[72px] overflow-hidden rounded-md bg-muted md:block">{a.image_url && <img src={a.image_url} alt="" className="h-full w-full object-cover" loading="lazy" />}</div>
          <div className="min-w-0">
            <Link to="/admin/articles/$id" params={{ id: a.id }} className="block truncate font-bold hover:underline">{titreComplet(a)}</Link>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              <span>{a.rubrique} · {formaterDate(a.date_parution)}</span>
              <Badge variant={a.statut === "publie" ? "default" : "secondary"}>{a.statut === "publie" ? "Publié" : "Brouillon"}</Badge>
              {a.a_la_une && <Badge variant="outline">À la une</Badge>}
              {a.recette_semaine && <Badge variant="outline">Recette de la semaine</Badge>}
              {!a.a_page && <Badge variant="outline">Sans texte : carte non cliquable</Badge>}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {a.statut === "publie" && !a.a_la_une && !a.recette_semaine && <Button variant="outline" size="sm" disabled={mettreUne.isPending} onClick={() => mettreUne.mutate(a.id)}>Mettre à la une</Button>}
            {a.statut === "publie" && a.rubrique === "Recettes" && !a.recette_semaine && <Button variant="outline" size="sm" disabled={recetteSemaine.isPending} onClick={() => recetteSemaine.mutate(a.id)}>Recette de la semaine</Button>}
            <Button asChild variant="outline" size="sm"><Link to="/admin/articles/$id" params={{ id: a.id }}>Modifier</Link></Button>
            <AlertDialog>
              <AlertDialogTrigger asChild><Button variant="ghost" size="sm" className="text-destructive hover:text-destructive">Supprimer</Button></AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Supprimer cet article ?</AlertDialogTitle>
                  <AlertDialogDescription>« {titreComplet(a)} » sera retiré du site et du back-office. Cette action est définitive.</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Annuler</AlertDialogCancel>
                  <AlertDialogAction onClick={() => supprimer.mutate(a.id)}>Supprimer</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </li>)}
      </ul>}
  </>;
}
