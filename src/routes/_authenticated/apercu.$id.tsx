import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, notFound } from "@tanstack/react-router";
import { GabaritArticle } from "@/components/article-gabarits";
import { articleAdminQuery, cartesPublieesQuery } from "@/lib/admin-articles";
import { carteDe, choisirALire, pageDe } from "@/lib/articles";

/* Aperçu d’un article, brouillon compris, dans le gabarit du site. Réservé à l’équipe. */
export const Route = createFileRoute("/_authenticated/apercu/$id")({
  head: () => ({ meta: [{ title: "Aperçu | Babi-Industrie" }, { name: "robots", content: "noindex" }] }),
  loader: async ({ context, params }) => {
    const [ligne] = await Promise.all([context.queryClient.fetchQuery(articleAdminQuery(params.id)), context.queryClient.ensureQueryData(cartesPublieesQuery)]);
    if (!ligne) throw notFound();
  },
  component: Apercu,
  errorComponent: () => <main className="bx-vide"><div className="bb-wrap"><h1>L’aperçu ne s’affiche pas.</h1><p>Rechargez la page dans un instant.</p></div></main>,
  notFoundComponent: () => <main className="bx-vide"><div className="bb-wrap"><h1>Article introuvable.</h1><p>Cet article n’existe pas ou vous n’y avez pas accès.</p></div></main>,
});

function Apercu() {
  const { id } = Route.useParams();
  const { data: ligne } = useSuspenseQuery(articleAdminQuery(id));
  const { data: cartes } = useSuspenseQuery(cartesPublieesQuery);
  const page = ligne ? pageDe(ligne) : undefined;
  if (!ligne || !page) return <main className="bx-vide"><div className="bb-wrap">
    <h1>Pas encore de texte.</h1>
    <p>Sans texte, cet article apparaît seulement comme une carte non cliquable sur la page Actualité.</p>
  </div></main>;
  const carte = carteDe(ligne);
  return <GabaritArticle page={page} carte={carte} aLire={choisirALire(cartes, carte.id, carte.rubrique)} />;
}
