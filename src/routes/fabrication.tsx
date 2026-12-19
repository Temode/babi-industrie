import { createFileRoute, Link } from "@tanstack/react-router";
import lavage from "@/assets/babi-lavage.webp.asset.json";
import roma from "@/assets/babi-roma.webp.asset.json";
import sauce from "@/assets/babi-sauce.webp.asset.json";
import machine from "@/assets/babi-machine.webp.asset.json";
import production from "@/assets/babi-production.asset.json";

const title = "Fabrication | Babi-Industrie";
const description = "De la tomate au produit fini : les cinq étapes de fabrication du double concentré de tomate Babi, de la réception des fruits à l’expédition.";
export const Route = createFileRoute("/fabrication")({
  head: () => ({ meta: [{ title }, { name: "description", content: description }, { property: "og:title", content: title }, { property: "og:description", content: description }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: Making,
});

// Textes des étapes : procédé type fourni par le propriétaire, à ne pas modifier.
const etapes = [
  { key: "roma", nom: "Réception et tri", texte: "Les tomates sont réceptionnées, puis triées pour ne garder que les fruits mûrs et sains.", image: roma.url, alt: "Tomates fraîches à la réception" },
  { key: "lavage", nom: "Lavage", texte: "Les fruits sont soigneusement lavés avant d’entrer dans la ligne de transformation.", image: lavage.url, alt: "Tomates lavées à l’eau" },
  { key: "sauce", nom: "Transformation", texte: "La tomate est transformée et concentrée pour obtenir un double concentré au goût régulier.", image: sauce.url, alt: "Concentré de tomate en cours de transformation" },
  { key: "machine", nom: "Conditionnement", texte: "Le concentré est conditionné en sachet et en seau sur des lignes automatisées.", image: machine.url, alt: "Ligne de conditionnement des sachets Babi" },
  { key: "production", nom: "Contrôle et expédition", texte: "Chaque lot est contrôlé avant de quitter l’usine pour rejoindre nos clients.", image: production.url, alt: "Seaux de concentré de tomate Babi prêts à l’expédition" },
] as const;
const regles = [
  { nom: "Port de gants", icone: <path d="M7 11V5a1.5 1.5 0 0 1 3 0v5M10 10V4a1.5 1.5 0 0 1 3 0v6M13 10V5a1.5 1.5 0 0 1 3 0v7M16 12V8a1.5 1.5 0 0 1 3 0v6a7 7 0 0 1-7 7h-1a6 6 0 0 1-5-3l-2-4a1.5 1.5 0 0 1 2.6-1.5L7 14" /> },
  { nom: "Charlotte et masque", icone: <path d="M4 13a8 8 0 0 1 16 0zM3 13h18M8 17h8" /> },
  { nom: "Lignes automatisées", icone: <><rect x="3" y="4" width="18" height="12" rx="2" /><path d="M7 20h10M12 16v4M7 9h4M7 12h7" /></> },
  { nom: "Contrôle des lots", icone: <path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3" /> },
];

function Making() {
  return <main className="bb-fabrication">
    <section className="bf-hero">
      <div className="bb-wrap">
        <nav className="bf-crumb" aria-label="Fil d’Ariane"><Link to="/">Accueil</Link><span aria-hidden="true">›</span><b aria-current="page">Fabrication</b></nav>
        <div className="g">
          <div>
            <span className="bb-kicker">Notre fabrication</span>
            <h1>De la tomate <em>au produit fini.</em></h1>
            <p className="bb-lead">Des processus de fabrication rigoureux, alliant tradition et innovation, pour offrir le meilleur aux consommateurs.</p>
          </div>
          <div className="ph">
            <img src={lavage.url} width={1050} height={1400} fetchPriority="high" alt="Tomates lavées à l’eau" />
            <div className="bf-badge"><b>5</b><span>étapes, du fruit frais au sachet</span></div>
          </div>
        </div>
      </div>
    </section>

    <section className="bf-line">
      <div className="g">
        <div className="head">
          <div><span className="bb-kicker">La ligne de production</span><h2>Chaque étape est suivie.</h2></div>
          <p className="bb-lead">De la réception des tomates jusqu’à l’expédition, rien n’est laissé au hasard.</p>
        </div>
        <div className="bf-rail">
          {etapes.map((e, i) => <div key={e.key} className="row">
            <span className="num">0{i + 1}</span>
            <div className="sc">
              <div className={`im ${e.key}`} role="img" aria-label={e.alt} style={{ backgroundImage: `url(${e.image})` }} />
              <div className="tx"><h3>{e.nom}</h3><p>{e.texte}</p></div>
            </div>
          </div>)}
        </div>
      </div>
    </section>

    <section className="bf-hyg">
      <div className="bb-wrap">
        <div className="tx">
          <span className="bb-kicker">Hygiène et sécurité</span>
          <h2>Des règles strictes, à chaque poste.</h2>
          <p>Sur nos lignes, chaque équipe travaille dans le respect des règles d’hygiène, pour des produits sûrs, du premier geste au dernier.</p>
        </div>
        <div className="tiles">
          {regles.map(r => <div key={r.nom}><svg viewBox="0 0 24 24" aria-hidden="true">{r.icone}</svg><b>{r.nom}</b></div>)}
        </div>
        <Link to="/qualite" className="bb-btn red">Qualité et certification <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg></Link>
      </div>
    </section>
  </main>;
}
