import { createFileRoute } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import equipe from "@/assets/babi-equipe.asset.json";
import production from "@/assets/babi-production.asset.json";
import engagement from "@/assets/babi-engagement.asset.json";
import inspire from "@/assets/babi-inspire.asset.json";
import atelier from "@/assets/babi-atelier.asset.json";
import logo from "@/assets/babi-logo.asset.json";

const title = "Babi-Industrie | L’excellence dans la transformation alimentaire";
const description = "Découvrez Babi-Industrie en Guinée : notre mission, notre savoir-faire et nos engagements pour l’excellence, la santé et l’environnement.";
export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title }, { name: "description", content: description },
    { property: "og:title", content: title }, { property: "og:description", content: description },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }), component: Index,
});
const navigation = [["Accueil", "accueil"], ["À propos", "apropos"], ["Nos Produits", "produits"], ["Processus de Fabrication", "fabrication"], ["Qualité et Certification", "qualite"], ["Actualité", "actualite"], ["Contact", "contact"]] as const;
function Index() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => { setReady(true); }, []);
  return <div className="babi-site">
    <header className="babi-header">
      <a href="#accueil" className="babi-logo" aria-label="Babi-Industrie, accueil"><img src={logo.url} alt="Babi" width={117} height={63}/></a>
      <nav className="babi-desktop-nav" aria-label="Navigation principale">{navigation.map(([name, id]) => <a href={`#${id}`} key={id}>{name === "Processus de Fabrication" ? "Fabrication" : name === "Qualité et Certification" ? "Qualité" : name}</a>)}</nav>
      <a href="#contact" className="babi-header-contact">Nous contacter</a>
      <button className="babi-menu-toggle" aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"} aria-expanded={menuOpen} aria-controls="mobile-navigation" data-testid={ready ? "navigation-ready" : "navigation-loading"} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X/> : <Menu/>}</button>
      {menuOpen && <nav className="babi-mobile-nav" id="mobile-navigation" aria-label="Navigation mobile">{navigation.map(([name, id]) => <a key={id} href={`#${id}`} onClick={() => setMenuOpen(false)}>{name}</a>)}</nav>}
    </header>
    <main>
      <section id="accueil" className="babi-hero">
        <img src={equipe.url} alt="L’équipe Babi-Industrie dans l’atelier de transformation alimentaire" width={433} height={232} fetchPriority="high"/>
        <div className="babi-hero-copy"><h1>Célébrer<br/>l’excellence dans<br/>la transformation<br/>alimentaire</h1><a href="#engagements" className="babi-button babi-button-light">Explorez notre engagement</a></div>
      </section>
      <section id="apropos" className="babi-mission babi-narrow">
        <p>Chez <strong>Babi-Industrie</strong>, notre mission est de promouvoir <strong>l’excellence</strong> dans la transformation alimentaire, afin de garantir des produits de <strong>qualité supérieure</strong>, respectueux de la santé et de l’environnement. Depuis notre création, nous nous sommes engagés à mettre en œuvre des processus de fabrication rigoureux, alliant tradition et innovation pour offrir le meilleur aux consommateurs.</p>
        <a href="#fabrication" className="babi-button">Découvrez Babi-Industrie</a>
      </section>
      <section id="produits" className="babi-inspire babi-content">
        <div className="babi-inspire-image"><img src={inspire.url} alt="Un plat cuisiné coloré, inspiration culinaire" width={320} height={145} loading="lazy"/><h2 className="sr-only">Inspire</h2></div>
        <p>La qualité alimentaire est au cœur de notre mission chez Babi-Industrie. Depuis notre création, nous travaillons avec rigueur pour offrir des produits savoureux et respectueux de nos engagements. Du champ à la table, l’innovation et le respect des traditions nous animent.</p>
      </section>
      <section id="engagements" className="babi-pact">
        <h2 className="babi-content">B! PACT : Babi-Industrie s’investit<br/>pour l’excellence, la santé et<br/>l’environnement</h2>
        <div id="qualite" className="babi-engagement">
          <img src={engagement.url} alt="Un collaborateur Babi-Industrie sur la ligne de fabrication" width={222} height={209} loading="lazy"/>
          <div className="babi-engagement-copy"><h3>Nos engagements<br/>pour le bien-être<br/>de tous</h3><p>Chez Babi-Industrie, nous plaçons la qualité et le bien-être au cœur de notre mission. Notre engagement se traduit par l’attention portée à nos produits, à nos équipes et à notre environnement. Ensemble, nous avançons vers un avenir plus responsable.</p><a href="#apropos" className="babi-button">Découvrez Babi-Industrie</a></div>
        </div>
      </section>
      <section id="fabrication" className="babi-workshop"><img src={atelier.url} alt="Des opératrices Babi-Industrie portant masques et gants sur la ligne de conditionnement" width={435} height={235} loading="lazy"/></section>
      <section id="carrieres" className="babi-careers babi-narrow">
        <h2>Rejoignez une<br/>entreprise<br/>engagée !</h2>
        <p>Travailler chez nous, c’est avoir un impact positif sur soi-même, sur les autres et sur l’environnement.</p>
        <p>Rejoignez une entreprise où votre engagement quotidien contribue à offrir des produits de qualité et à bâtir un avenir plus durable pour tous.</p>
        <a href="#pourquoi-babi" className="babi-button">Pourquoi travailler chez Babi-Industrie</a>
        <details id="pourquoi-babi" className="babi-career-reasons"><summary>Notre ambition commune</summary><p>Contribuer à la qualité alimentaire, partager un savoir-faire et grandir au sein d’une entreprise engagée.</p></details>
        <details className="babi-jobs"><summary className="babi-button babi-button-outline">Nos offres d’emploi</summary><p>Les offres d’emploi seront présentées ici dès leur transmission par l’équipe Babi-Industrie.</p></details>
      </section>
      <div className="babi-production"><img src={production.url} alt="Des pots de concentré de tomate Babi sur la ligne de production" width={435} height={217} loading="lazy"/></div>
      <section className="babi-pending babi-content"><div id="actualite"><h2>Actualité</h2><p>Les actualités de Babi-Industrie seront ajoutées prochainement.</p></div><div id="contact"><h2>Contact</h2><p>Les coordonnées officielles de Babi-Industrie seront ajoutées prochainement.</p></div></section>
    </main>
    <footer className="babi-footer">
      <div className="babi-footer-main">
        <div className="babi-footer-brand"><a href="#accueil" aria-label="Retour à l’accueil Babi-Industrie"><img src={logo.url} alt="Babi" width={117} height={63}/></a><p>L’excellence dans la transformation alimentaire, au cœur de nos engagements.</p><span>République de Guinée</span></div>
        <nav aria-label="Découvrir Babi"><h2>Découvrir Babi</h2><a href="#apropos">À propos</a><a href="#produits">Nos produits</a><a href="#fabrication">Notre fabrication</a><a href="#actualite">Actualité</a></nav>
        <nav aria-label="Nos engagements"><h2>Nos engagements</h2><a href="#engagements">B! PACT</a><a href="#qualite">Qualité et certification</a><a href="#carrieres">Rejoindre Babi</a></nav>
        <div className="babi-footer-contact"><h2>Échangeons</h2><p>Découvrez notre entreprise et nos engagements.</p><a href="#contact" className="babi-footer-cta">Nous contacter <span aria-hidden="true">↗</span></a></div>
      </div>
      <div className="babi-footer-bottom"><p>© {new Date().getFullYear()} Babi-Industrie. Tous droits réservés.</p><a href="#accueil">Retour en haut <span aria-hidden="true">↑</span></a></div>
    </footer>
  </div>;
}
