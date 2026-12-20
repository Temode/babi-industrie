import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, type ErrorComponentProps } from "@tanstack/react-router";
import { useState } from "react";
import { LienArticle } from "@/components/lien-article";
import { Soon } from "@/components/site-layout";
import { articlesDe, composerJournal, moisAnnee, rubriques, type Article, type Rubrique } from "@/lib/articles";
import { lireJournal } from "@/lib/articles.functions";

const journalQuery = queryOptions({ queryKey: ["journal"], queryFn: () => lireJournal() });

const title = "Actualité | Babi-Industrie";
const description = "Le journal Babi : nouvelles de l’entreprise, recettes et conseils autour de la tomate.";
export const Route = createFileRoute("/actualite")({
  head: () => ({ meta: [{ title }, { name: "description", content: description }, { property: "og:title", content: title }, { property: "og:description", content: description }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  /* Rubrique choisie dans l’adresse : « Toutes les recettes » ouvre le journal déjà filtré. */
  validateSearch: (search: Record<string, unknown>): { rubrique?: Rubrique } => {
    const r = rubriques.find(x => x === search["rubrique"]);
    return r ? { rubrique: r } : {};
  },
  loader: ({ context }) => context.queryClient.ensureQueryData(journalQuery),
  component: News,
  errorComponent: Erreur,
  notFoundComponent: () => <main className="bx-vide"><div className="bb-wrap"><h1>Page introuvable.</h1><p>Cette page n’existe pas.</p><Link to="/" className="bb-btn red">Retour à l’accueil</Link></div></main>,
});

function Erreur({ error }: ErrorComponentProps) {
  console.error(error);
  return <main className="bx-vide"><div className="bb-wrap">
    <h1>Le journal ne s’affiche pas.</h1>
    <p>Un problème est survenu de notre côté. Vous pouvez réessayer dans un instant.</p>
    <Link to="/" className="bb-btn red">Retour à l’accueil</Link>
  </div></main>;
}

const Arrow = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>;
const Check = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>;

/* Une carte ouvre la page de son article ; elle reste inactive tant que cette page n’existe pas. */
function Card({ a, mob = false }: { a: Article; mob?: boolean }) {
  return <LienArticle id={a.id} actif={a.aPage} className={mob ? "bn-card mob" : "bn-card"}>
    <img className="im" src={a.image} alt={a.alt} width={400} height={280} loading="lazy" style={a.cadrage ? { objectPosition: a.cadrage } : undefined} />
    <div>
      <div className="bn-meta"><span className="bn-tg">{a.rubrique}</span><span className="dt">{a.date}</span></div>
      <h3>{a.titre}</h3>
      <span className="rd">{a.duree}</span>
      <span className="d">{a.date}</span>
    </div>
  </LienArticle>;
}

function News() {
  const rubrique = Route.useSearch().rubrique ?? "Tout";
  const navigate = Route.useNavigate();
  const setRubrique = (r: Rubrique | "Tout") => void navigate({ to: ".", search: r === "Tout" ? {} : { rubrique: r }, replace: true, resetScroll: false });
  const { data } = useSuspenseQuery(journalQuery);
  const { une, suite, recette } = composerJournal(data.cartes);
  /* « À lire aussi » montre six articles ; « Voir plus d’articles » en ajoute six. */
  const [nombre, setNombre] = useState(6);
  /* Rubrique choisie : chaque zone reste en place et ne garde que ses articles de la rubrique. */
  const visibles = new Set(articlesDe(rubrique, data.cartes).map(a => a.id));
  const grande = une && visibles.has(une.id) ? une : undefined;
  const cote = suite.slice(0, 2).filter(a => visibles.has(a.id));
  const tous = suite.slice(2).filter(a => visibles.has(a.id));
  const reste = tous.slice(0, nombre);
  const dernier = data.cartes[0];
  const zone = Boolean(grande) || cote.length > 0;

  return <main className="bb-actualite">
    <section className={zone ? "bn-mast" : "bn-mast sans-zone"}>
      <div className="bb-wrap">
        <nav className="bn-crumb" aria-label="Fil d’Ariane"><Link to="/">Accueil</Link><span aria-hidden="true">›</span><b aria-current="page">Actualité</b></nav>
        <div className="top">
          <h1>Le journal <em>Babi.</em></h1>
          <div className="ed"><b>{dernier ? moisAnnee(dernier.dateIso) : ""}</b><p>Nouvelles de l’entreprise, recettes et conseils autour de la tomate.</p></div>
        </div>
      </div>
      <div className="bn-filters" role="group" aria-label="Filtrer par rubrique" data-testid="filtres">
        {(["Tout", ...rubriques] as const).map(r => <button key={r} type="button" aria-pressed={rubrique === r} onClick={() => setRubrique(r)}>{r}</button>)}
      </div>
      {zone && <div className={grande ? "bn-une" : "bn-une sans-une"}>
        {grande && <div className="bn-feat">
          <LienArticle id={grande.id} actif={grande.aPage} className="imlink" decoratif><img className="im" src={grande.image} alt={grande.alt} width={816} height={600} fetchPriority="high" style={grande.cadrage ? { objectPosition: grande.cadrage } : undefined} /></LienArticle>
          <div className="c">
            <div className="bn-meta"><span className="bn-tg">{grande.rubrique}</span><span>{grande.date}<span className="bb-d"> · {grande.duree}</span></span></div>
            <h2>{grande.titre}</h2>
            {grande.chapo && <p className="max-lg:line-clamp-3">{grande.chapo}</p>}
            <LienArticle id={grande.id} actif={grande.aPage} className="more">Lire l’article <Arrow /></LienArticle>
          </div>
        </div>}
        <div className="bn-side">
          {cote.map(a => <LienArticle key={a.id} id={a.id} actif={a.aPage} className="sm">
            <img src={a.image} alt={a.alt} width={400} height={200} style={a.cadrage ? { objectPosition: a.cadrage } : undefined} />
            <div className="b"><div className="bn-meta"><span className="bn-tg">{a.rubrique}</span><span>{a.duree}</span></div><h3>{a.titre}</h3></div>
          </LienArticle>)}
        </div>
      </div>}
    </section>

    {recette && <section className="bn-recipe">
      <div className="g">
        <div className="bn-plate">
          <img src={recette.image} alt={recette.alt} width={560} height={560} loading="lazy" style={recette.cadrage ? { objectPosition: recette.cadrage } : undefined} />
          <div className="tag"><span>Recette<br />de la<br />semaine</span></div>
        </div>
        <div>
          <span className="bb-kicker">Recette</span>
          <h2>{recette.titre}</h2>
          <div className="bn-chips">
            <span><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>{recette.duree}</span>
            <span><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.5" /><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6" /><path className="bb-d" d="M16 4.5a3.5 3.5 0 0 1 0 7M21 20c0-3-2-5.4-4.5-5.9" /></svg>{data.recette?.personnes}</span>
            <span><Check />{data.recette?.difficulte}</span>
          </div>
          <div className="bn-ing">
            <h3>Ingrédients</h3>
            <ul>{(data.recette?.ingredients ?? []).slice(0, 8).map((i, n) => <li key={n}><Check /><span>{i.quantite} {i.nom}</span></li>)}</ul>
          </div>
          <LienArticle id={recette.id} actif={recette.aPage} className="bb-btn white">Voir la recette complète <Arrow /></LienArticle>
        </div>
      </div>
    </section>}

    <section className="bn-all">
      <div className="bb-wrap">
        <div className="head"><span className="bb-kicker">Tous les articles</span><h2>À lire aussi.</h2></div>
        <div className="bn-grid" data-testid="articles">
          {cote.map(a => <Card key={a.id} a={a} mob />)}
          {reste.map(a => <Card key={a.id} a={a} />)}
        </div>
        {reste.length === 0 && <p className={cote.length ? "bn-vide ordi" : "bn-vide"}>Aucun autre article dans cette rubrique pour le moment.</p>}
        <div className="bn-more">{tous.length > nombre ? <button type="button" className="bb-btn red" onClick={() => setNombre(n => n + 6)}>Voir plus d’articles</button> : <Soon className="bb-btn red">Voir plus d’articles</Soon>}</div>
      </div>
    </section>
  </main>;
}
