import { createFileRoute, Link } from "@tanstack/react-router";
import machine from "@/assets/babi-machine.webp.asset.json";
import recolte from "@/assets/babi-recolte.webp.asset.json";
import equipe from "@/assets/babi-equipe-ligne.webp.asset.json";
import { Soon } from "@/components/site-layout";

const title = "À propos | Babi-Industrie";
const description = "Découvrez Babi-Industrie : la qualité au cœur de nos produits et de nos processus, entre innovation, excellence et durabilité.";
export const Route = createFileRoute("/a-propos")({
  head: () => ({ meta: [{ title }, { name: "description", content: description }, { property: "og:title", content: title }, { property: "og:description", content: description }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: About,
});

const principes = [
  { nom: "Qualité", d: "M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8L3.5 9.2l5.9-.9z" },
  { nom: "Innovation", d: "M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z" },
  { nom: "Durabilité", d: "M5 19c8 0 14-6 14-14C11 5 5 10 5 17v2zM5 19l7-7" },
] as const;

function About() {
  return <main className="bb-about">
    <section className="ba-hero">
      <div className="bb-wrap">
        <nav className="ba-crumb" aria-label="Fil d’Ariane"><Link to="/">Accueil</Link><span aria-hidden="true">›</span><b aria-current="page">À propos</b></nav>
        <span className="bb-kicker">Notre entreprise</span>
        <h1>Babi-Industrie : <em>la qualité</em> au cœur de nos produits et de nos processus.</h1>
      </div>
      <div className="bb-wrap ba-band">
        <img src={machine.url} width={1085} height={822} fetchPriority="high" alt="Opérateur sur une ligne de conditionnement Babi" />
        <div className="ba-card">
          <span className="bb-kicker">Découvrir Babi</span>
          <p>Chez Babi-Industrie, notre engagement envers l’excellence repose sur trois principes fondamentaux : qualité, innovation et durabilité.</p>
        </div>
      </div>
    </section>

    <section className="ba-vision">
      <div className="bb-wrap">
        <img className="ph" src={recolte.url} width={995} height={948} loading="lazy" alt="Récolte de tomates" />
        <div>
          <span className="bb-kicker">Notre vision</span>
          <h2>Une vision innovante au service de l’excellence alimentaire.</h2>
          <p className="bb-lead">Fondée avec la vision de fournir des produits alimentaires de haute qualité à un marché en pleine expansion, l’entreprise a rapidement su s’imposer comme un acteur clé grâce à son engagement envers l’innovation et l’excellence.</p>
        </div>
      </div>
    </section>

    <section className="ba-method">
      <div className="top">
        <div><span className="bb-kicker">Méthodes et excellence</span><h2>Qualité, innovation et durabilité.</h2></div>
        <blockquote className="ba-quote"><p>Nous croyons que la véritable qualité résulte d’un travail rigoureux, d’une innovation constante et d’un respect profond pour notre environnement et nos partenaires.</p></blockquote>
      </div>
      <div className="ba-prin">
        {principes.map(p => <div key={p.nom}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={p.d} /></svg><b>{p.nom}</b></div>)}
      </div>
    </section>

    <section className="ba-team">
      <div className="bb-wrap">
        <div className="ba-bandt">
          <img src={equipe.url} width={1600} height={1066} loading="lazy" alt="Équipes Babi sur une ligne de production" />
          <span className="bb-kicker">Nos équipes</span>
          <h2>La passion comme au premier jour.</h2>
          <Soon className="bb-btn white">Rejoindre Babi <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg></Soon>
        </div>
      </div>
    </section>
  </main>;
}
