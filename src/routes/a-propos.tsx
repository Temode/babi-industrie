import { createFileRoute, Link } from "@tanstack/react-router";
import machine from "@/assets/babi-machine.webp.asset.json";
import recolte from "@/assets/babi-recolte.webp.asset.json";
import equipe from "@/assets/babi-equipe-apropos.webp.asset.json";

const title = "À propos | Babi-Industrie";
const description = "Découvrez Babi-Industrie : la qualité au cœur de nos produits et de nos processus, entre innovation, excellence et durabilité.";
export const Route = createFileRoute("/a-propos")({
  head: () => ({ meta: [{ title }, { name: "description", content: description }, { property: "og:title", content: title }, { property: "og:description", content: description }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: About,
});

function About() {
  return <main className="bb-about">
    <section className="bb-wrap ba-hero">
      <div className="ba-hero-copy">
        <nav aria-label="Fil d’Ariane"><Link to="/">Accueil</Link><span aria-hidden="true">›</span><span>À propos</span></nav>
        <span className="bb-kicker">Notre entreprise</span>
        <h1>Babi-Industrie : la qualité au cœur de nos produits et de nos processus.</h1>
      </div>
      <img src={machine.url} width={1085} height={822} fetchPriority="high" alt="Opérateur sur une ligne de conditionnement Babi" />
    </section>

    <section className="bb-wrap ba-intro">
      <div><span className="bb-kicker">Découvrir Babi</span><h2>Une vision innovante au service de l’excellence alimentaire.</h2></div>
      <p>Chez Babi-Industrie, notre engagement envers l’excellence repose sur trois principes fondamentaux : qualité, innovation et durabilité.</p>
    </section>

    <section className="bb-wrap ba-vision">
      <div><span className="bb-kicker">Notre vision</span><h2>Une vision innovante au service de l’excellence alimentaire</h2>
        <p>Fondée avec la vision de fournir des produits alimentaires de haute qualité à un marché en pleine expansion, l’entreprise a rapidement su s’imposer comme un acteur clé grâce à son engagement envers l’innovation et l’excellence.</p>
      </div>
      <img src={recolte.url} width={995} height={948} loading="lazy" alt="Récolte de tomates" />
    </section>

    <section className="bb-wrap ba-method">
      <span className="bb-kicker">Méthodes et excellence</span>
      <h2>Qualité, innovation et durabilité.</h2>
      <p>Chez Babi-Industrie, notre engagement envers l’excellence repose sur trois principes fondamentaux : qualité, innovation et durabilité.</p>
      <blockquote>« Nous croyons que la véritable qualité résulte d’un travail rigoureux, d’une innovation constante et d’un respect profond pour notre environnement et nos partenaires. »</blockquote>
    </section>

    <section className="bb-wrap ba-passion">
      <img src={equipe.url} width={886} height={948} loading="lazy" alt="Collaborateur dans un environnement industriel" />
      <div><span className="bb-kicker">Nos équipes</span><h2>La passion comme au premier jour</h2></div>
    </section>
  </main>;
}