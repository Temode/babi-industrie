import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, notFound, type ErrorComponentProps } from "@tanstack/react-router";
import { GabaritArticle } from "@/components/article-gabarits";
import { lireArticle } from "@/lib/articles.functions";

const articleQuery = (slug: string) => queryOptions({
  queryKey: ["article", slug],
  queryFn: async () => {
    const article = await lireArticle({ data: { slug } });
    if (!article) throw notFound();
    return article;
  },
});

export const Route = createFileRoute("/actualite_/$slug")({
  loader: ({ params, context }) => context.queryClient.ensureQueryData(articleQuery(params.slug)),
  head: ({ loaderData }) => {
    if (!loaderData) return { meta: [{ title: "Article introuvable | Babi-Industrie" }, { name: "robots", content: "noindex" }] };
    const title = `${loaderData.carte.titre.replace(/\.$/, "")} | Babi-Industrie`;
    const description = loaderData.page.chapo;
    return { meta: [{ title }, { name: "description", content: description }, { property: "og:title", content: title }, { property: "og:description", content: description }, { property: "og:type", content: "article" }, { name: "twitter:card", content: "summary_large_image" }] };
  },
  component: PageArticleOuRecette,
  notFoundComponent: Introuvable,
  errorComponent: Erreur,
});

function Introuvable() {
  return <main className="bx-vide"><div className="bb-wrap">
    <h1>Article introuvable.</h1>
    <p>Cet article n’existe pas ou n’est pas encore publié.</p>
    <Link to="/actualite" className="bb-btn red">Retour au journal</Link>
  </div></main>;
}
function Erreur({ error }: ErrorComponentProps) {
  console.error(error);
  return <main className="bx-vide"><div className="bb-wrap">
    <h1>Cet article ne s’affiche pas.</h1>
    <p>Un problème est survenu de notre côté. Vous pouvez réessayer dans un instant.</p>
    <Link to="/actualite" className="bb-btn red">Retour au journal</Link>
  </div></main>;
}

function PageArticleOuRecette() {
  const { slug } = Route.useParams();
  const { data } = useSuspenseQuery(articleQuery(slug));
  return <GabaritArticle page={data.page} carte={data.carte} aLire={data.aLire} />;
}
