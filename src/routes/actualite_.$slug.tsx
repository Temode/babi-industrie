import { createFileRoute, Link, notFound, type ErrorComponentProps } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import logo from "@/assets/babi-logo.asset.json";
import machine from "@/assets/babi-machine.webp.asset.json";
import { LienArticle } from "@/components/lien-article";
import { carteDe, pageDe, type Article, type PageArticle, type PageRecette } from "@/data/actualites";
import { liensDePartage } from "@/lib/partage";

export const Route = createFileRoute("/actualite_/$slug")({
  loader: ({ params }) => {
    const page = pageDe(params.slug);
    const carte = carteDe(params.slug);
    if (!page || !carte) throw notFound();
    return { page, carte };
  },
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

const Check = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>;
const Arrow = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>;

/* Partage : Facebook, WhatsApp, LinkedIn, puis copie du lien. */
function Partage({ titre }: { titre: string }) {
  const [copie, setCopie] = useState(false);
  useEffect(() => {
    if (!copie) return;
    const t = window.setTimeout(() => setCopie(false), 2000);
    return () => window.clearTimeout(t);
  }, [copie]);
  const ouvrir = (reseau: "facebook" | "whatsapp" | "linkedin") => window.open(liensDePartage(window.location.href, titre)[reseau], "_blank", "noopener,noreferrer");
  const copier = () => { void navigator.clipboard.writeText(window.location.href).then(() => setCopie(true)); };
  return <div className="bx-share">
    Partager
    <button type="button" aria-label="Partager sur Facebook" onClick={() => ouvrir("facebook")}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8z" /></svg></button>
    <button type="button" aria-label="Partager sur WhatsApp" onClick={() => ouvrir("whatsapp")}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z" /></svg></button>
    <button type="button" aria-label="Partager sur LinkedIn" onClick={() => ouvrir("linkedin")}><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3" /><path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7" /></svg></button>
    <button type="button" aria-label={copie ? "Lien copié" : "Copier le lien"} className={copie ? "ok" : undefined} onClick={copier}>
      {copie ? <Check /> : <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1" /></svg>}
    </button>
    <span className="sr-only" role="status">{copie ? "Lien copié" : ""}</span>
  </div>;
}

function Fil({ rubrique }: { rubrique: string }) {
  return <nav className="bn-crumb" aria-label="Fil d’Ariane"><Link to="/">Accueil</Link><span aria-hidden="true">›</span><Link to="/actualite">Actualité</Link><span aria-hidden="true">›</span><b>{rubrique}</b></nav>;
}

function ALire({ ids }: { ids: string[] }) {
  const cartes = ids.map(carteDe).filter((a): a is Article => Boolean(a));
  return <section className="bx-also">
    <div className="bb-wrap">
      <span className="bb-kicker">À lire aussi</span>
      <h2>Dans le journal.</h2>
      <div className="grid">
        {cartes.map(a => <LienArticle key={a.id} id={a.id} className="bx-card">
          <img className="im" src={a.image} alt={a.alt} width={400} height={260} loading="lazy" style={a.cadrage ? { objectPosition: a.cadrage } : undefined} />
          <div>
            <div className="bn-meta"><span className="bn-tg">{a.rubrique}</span><span className="bb-d">{a.date}</span></div>
            <h3>{a.titre}</h3>
          </div>
        </LienArticle>)}
      </div>
    </div>
  </section>;
}

function Recette({ page, carte }: { page: PageRecette; carte: Article }) {
  return <main className="bb-article">
    <section className="bx-rh">
      <div className="bb-wrap">
        <Fil rubrique={carte.rubrique} />
        <div className="bx-band">
          <img className="bx-plate" src={carte.image} alt={carte.alt} width={500} height={500} fetchPriority="high" />
          <div className="bn-meta"><span className="bn-tg">{page.etiquette}</span><span>{carte.date}</span></div>
          <h1>{page.titre}</h1>
          <p>{page.chapo}</p>
          <div className="bx-chips">
            <span><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>{carte.duree}</span>
            <span><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.5" /><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6" /></svg>{page.personnes}</span>
            <span><Check />{page.difficulte}</span>
          </div>
        </div>
        <div className="bx-rb">
          <aside className="bx-ingc" data-testid="ingredients">
            <h2>Ingrédients</h2>
            <p className="pp">Pour {page.personnes}</p>
            <ul>{page.ingredients.map(i => <li key={i.nom}><Check /><span><b>{i.quantite}</b> {i.nom}</span></li>)}</ul>
            <div className="prod2"><i style={{ backgroundImage: `url(${machine.url})` }} /><span><b>Double concentré Babi</b>En sachet et en seau</span></div>
          </aside>
          <div className="bx-steps">
            <span className="bb-kicker">Préparation</span>
            <h2>{page.titreEtapes[0]} <em>{page.titreEtapes[1]}</em></h2>
            {page.etapes.map((e, i) => <div className="st" key={e.titre}>
              <span className="n">{String(i + 1).padStart(2, "0")}</span>
              <div><h3>{e.titre}</h3><p>{e.texte}</p></div>
            </div>)}
            <div className="tip">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z" /></svg>
              <div><b>L’astuce Babi</b><p>{page.astuce}</p></div>
            </div>
            <div className="bx-foot">
              <Partage titre={carte.titre} />
              <Link to="/actualite" search={{ rubrique: "Recettes" }} className="bb-btn line">Toutes les recettes</Link>
            </div>
          </div>
        </div>
      </div>
    </section>
    <ALire ids={page.aLire} />
  </main>;
}

function Article_({ page, carte }: { page: PageArticle; carte: Article }) {
  /* Sur téléphone, « 3 min de lecture » devient « 3 min ». */
  const [duree, suite] = carte.duree.endsWith(" de lecture") ? [carte.duree.slice(0, -" de lecture".length), " de lecture"] : [carte.duree, ""];
  return <main className="bb-article">
    <section className="bx-ah">
      <div className="bb-wrap">
        <Fil rubrique={carte.rubrique} />
        <div className="top">
          <div className="bn-meta"><span className="bn-tg">{carte.rubrique}</span><span>{carte.date} · {duree}<span className="bb-d">{suite}</span></span></div>
          <h1>{page.titre}{page.titreRouge && <> <em>{page.titreRouge}</em></>}</h1>
          <p className="chapo">{page.chapo}</p>
        </div>
        <div className="byline">
          <div className="by"><i><img src={logo.url} alt="" width={36} height={20} /></i><div><b>{page.auteur}</b><span>{page.lieu}</span></div></div>
          <Partage titre={carte.titre} />
        </div>
        <img className="cover" src={carte.image} alt={carte.alt} width={1248} height={620} fetchPriority="high" style={carte.cadrage ? { objectPosition: carte.cadrage } : undefined} />
        <p className="cap">{page.legende}</p>
        <div className="body"><div className="c">
          {page.corps.map((b, i) => b.type === "p" ? <p key={i}>{b.texte}</p>
            : b.type === "intertitre" ? <h2 key={i}>{b.texte}</h2>
            : b.type === "citation" ? <blockquote className="quote" key={i}><p>{b.texte}</p><span>{b.auteur}</span></blockquote>
            : <div className="links" key={i}>{b.liens.map(l => <Link key={l.vers} to={l.vers}>{l.libelle} <Arrow /></Link>)}</div>)}
          <div className="bx-foot">
            <Partage titre={carte.titre} />
            <Link to="/contact" className="bb-btn red">Nous contacter</Link>
          </div>
        </div></div>
      </div>
    </section>
    <ALire ids={page.aLire} />
  </main>;
}

function PageArticleOuRecette() {
  const { page, carte } = Route.useLoaderData();
  return page.gabarit === "recette" ? <Recette page={page} carte={carte} /> : <Article_ page={page} carte={carte} />;
}
