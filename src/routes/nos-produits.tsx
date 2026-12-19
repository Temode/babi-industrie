import { createFileRoute, Link } from "@tanstack/react-router";
import tomate from "@/assets/babi-tomate.webp.asset.json";
import machine from "@/assets/babi-machine.webp.asset.json";
import production from "@/assets/babi-production.asset.json";
import { Soon } from "@/components/site-layout";

const title = "Nos produits | Babi-Industrie";
const description = "Le double concentré de tomate Babi, en sachet et en seau : pour la cuisine de chaque jour comme pour les grandes quantités.";
export const Route = createFileRoute("/nos-produits")({
  head: () => ({ meta: [{ title }, { name: "description", content: description }, { property: "og:title", content: title }, { property: "og:description", content: description }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: Products,
});

// Contenance, conditionnement et conservation : valeurs fournies par le propriétaire.
const formats = [
  { key: "sachet", tag: "Format sachet", nom: "Babi en sachet", specs: [["Contenance", "70 g"], ["Conditionnement", "Carton de 50 sachets"], ["Conservation", "À l’abri de la chaleur et de l’humidité"]], image: machine.url, alt: "Sachets de double concentré de tomate Babi sur la ligne de conditionnement" },
  { key: "seau", tag: "Format seau", nom: "Babi en seau", specs: [["Contenance", "1 kg"], ["Conditionnement", "Carton de 6 seaux"], ["Conservation", "Au frais après ouverture"]], image: production.url, alt: "Seaux de double concentré de tomate Babi sur la ligne de production" },
] as const;
const clients = [
  { nom: "Grossistes", d: "M3 9l9-6 9 6v11H3zM9 20v-6h6v6" },
  { nom: "Commerçants", d: "M4 7h16l-1 13H5zM9 7a3 3 0 0 1 6 0" },
  { nom: "Restaurateurs", d: "M7 3v8M5 3v4a2 2 0 0 0 4 0V3M7 11v10M16 3c-2 2-2 6 0 8v10" },
] as const;

function Products() {
  return <main className="bb-produits">
    <section className="bp-hero">
      <div className="bb-wrap">
        <nav className="bp-crumb" aria-label="Fil d’Ariane"><Link to="/">Accueil</Link><span aria-hidden="true">›</span><b aria-current="page">Nos produits</b></nav>
      </div>
      <div className="bp-stage">
        <h1>Double<br />concentré<br />de tomate.</h1>
        <img src={tomate.url} width={1342} height={977} fetchPriority="high" alt="Tomate Babi sur sa tige" />
        <div className="info">
          <p>La tomate Babi, transformée avec rigueur, entre tradition et innovation.</p>
          <div className="chips"><span className="bp-chip">En sachet</span><span className="bp-chip">En seau</span></div>
        </div>
      </div>
    </section>

    <section className="bp-range">
      <div className="bb-wrap">
        <div className="head">
          <div><span className="bb-kicker">La gamme</span><h2>Deux formats, <em>un même goût.</em></h2></div>
          <p className="bb-lead">Le double concentré de tomate Babi existe en sachet et en seau, pour la cuisine de chaque jour comme pour les grandes quantités.</p>
        </div>
        <div className="bp-formats">
          {formats.map(f => <article key={f.key} className="bp-fmt">
            <div className={`im ${f.key}`} role="img" aria-label={f.alt} style={{ backgroundImage: `url(${f.image})` }} />
            <div className="body">
              <span className="tag">{f.tag}</span>
              <h3>{f.nom}</h3>
              <p className="sub">Double concentré de tomate</p>
              <div className="bp-specs">
                {f.specs.map(([k, v]) => <div key={k}><span>{k}</span><b>{v}</b></div>)}
              </div>
            </div>
          </article>)}
        </div>
      </div>
    </section>

    <section className="bp-dist">
      <div className="box">
        <div>
          <span className="bb-kicker">Professionnels</span>
          <h2>Vous souhaitez distribuer les produits Babi ?</h2>
          <p>Grossistes, commerçants, restaurateurs : parlons de vos besoins.</p>
          <Soon className="bb-btn white">Nous contacter <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8" /></svg></Soon>
        </div>
        <div className="side">
          {clients.map(c => <div key={c.nom}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={c.d} /></svg>{c.nom}</div>)}
        </div>
      </div>
    </section>
  </main>;
}
