import { createFileRoute, Link } from "@tanstack/react-router";
import gouttes from "@/assets/babi-gouttes.webp.asset.json";
import logo from "@/assets/babi-logo.asset.json";

const title = "Qualité et certification | Babi-Industrie";
const description = "La qualité, lot après lot : chaque lot de double concentré de tomate Babi est contrôlé à la réception, en production et avant expédition.";
export const Route = createFileRoute("/qualite")({
  head: () => ({ meta: [{ title }, { name: "description", content: description }, { property: "og:title", content: title }, { property: "og:description", content: description }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: Quality,
});

const check = "M5 12.5l4.5 4.5L19 7.5";
const criteres = ["Couleur", "Consistance", "Taux de concentration", "Goût et odeur", "Étanchéité de l’emballage", "Date et numéro de lot"] as const;
const controles = [
  { quand: "À la réception", nom: "Les matières premières", texte: "Chaque arrivage est inspecté : aspect, maturité et fraîcheur, avant d’entrer en production.", d: "M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10" },
  { quand: "En production", nom: "La transformation", texte: "Couleur, consistance et taux de concentration sont mesurés tout au long de la fabrication.", d: "M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3" },
  { quand: "Avant expédition", nom: "Le produit fini", texte: "Goût, étanchéité de l’emballage, date et numéro de lot : rien ne sort sans validation.", d: check },
] as const;
const engagements = [
  { nom: "Traçabilité de chaque lot", texte: "Chaque sachet et chaque seau porte une date et un numéro de lot.", icone: <path d="M4 6h16M4 12h16M4 18h10" /> },
  { nom: "Hygiène sur toutes les lignes", texte: "Gants, charlotte et masque à chaque poste, et des lignes entretenues chaque jour.", icone: <path d="M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7z" /> },
  { nom: "Des équipes formées", texte: "Nos collaborateurs sont formés aux bonnes pratiques d’hygiène et de fabrication.", icone: <><circle cx="9" cy="8" r="3.5" /><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M16 4.5a3.5 3.5 0 0 1 0 7M21 20c0-3-2-5.4-4.5-5.9" /></> },
  { nom: "À l’écoute des consommateurs", texte: "Chaque remarque sur un produit est examinée et suivie.", icone: <path d="M4 5h16v11H8l-4 4z" /> },
];

function Quality() {
  return <main className="bb-qualite">
    <section className="bq-hero">
      <div className="bb-wrap">
        <nav className="bq-crumb" aria-label="Fil d’Ariane"><Link to="/">Accueil</Link><span aria-hidden="true">›</span><b aria-current="page">Qualité<span className="bb-d"> et certification</span></b></nav>
        <div className="g">
          <div>
            <span className="bb-kicker">Qualité et certification</span>
            <h1>La qualité, <em>lot après lot.</em></h1>
            <p className="bb-lead">La qualité alimentaire est au cœur de notre mission. Chaque lot de double concentré Babi est contrôlé avant de quitter l’usine.</p>
            <div className="stats">
              <div><b>3</b><span>niveaux de contrôle</span></div>
              <div><b>6</b><span>critères <span className="bb-d">vérifiés sur chaque lot</span><span className="bb-m">par lot</span></span></div>
              <div><b>100&nbsp;%</b><span>des lots tracés</span></div>
            </div>
          </div>
          <div className="bq-desk">
            <div className="bg"><img src={gouttes.url} width={933} height={1400} fetchPriority="high" alt="Tomates perlées d’eau" /></div>
            <div className="bq-sheet" data-testid="fiche">
              <div className="top">
                <div><small>Fiche de contrôle</small><h4>Double concentré de tomate</h4><div className="lot">Sachet 70 g · Lot BB-2612-014</div></div>
                <img className="logo2" src={logo.url} width={58} height={32} alt="Babi" />
              </div>
              <div className="rows">
                {criteres.map(c => <div key={c}><span>{c}</span><em><svg viewBox="0 0 24 24" aria-hidden="true"><path d={check} /></svg>Conforme</em></div>)}
              </div>
              <div className="bq-stamp">LOT<br />VALIDÉ</div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section className="bq-levels">
      <div className="bb-wrap">
        <div className="head">
          <div><span className="bb-kicker">Nos contrôles</span><h2>Trois contrôles, <em>de l’entrée à la sortie.</em></h2></div>
          <p className="bb-lead">Nous vérifions la qualité avant, pendant et après la fabrication, pour que chaque produit soit conforme.</p>
        </div>
        <div className="bq-lv">
          {controles.map(c => <div key={c.nom} className="c">
            <span className="ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d={c.d} /></svg></span>
            <div><small>{c.quand}</small><h3>{c.nom}</h3><p>{c.texte}</p></div>
          </div>)}
        </div>
      </div>
    </section>

    <section className="bq-eng">
      <div className="g">
        <div>
          <span className="bb-kicker">Nos engagements qualité</span>
          <h2>Une exigence partagée par toutes nos équipes.</h2>
          <p className="bb-lead">La qualité ne repose pas sur un seul contrôle : c’est une habitude de travail, à chaque poste et chaque jour.</p>
        </div>
        <div className="list">
          {engagements.map(e => <div key={e.nom}><svg viewBox="0 0 24 24" aria-hidden="true">{e.icone}</svg><p><b>{e.nom}</b><span>{e.texte}</span></p></div>)}
        </div>
      </div>
    </section>
  </main>;
}
