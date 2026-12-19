import { createFileRoute } from "@tanstack/react-router";
import { ArrowDown, ArrowRight, ArrowUpRight, Leaf, Menu, ShieldCheck, Sprout, X } from "lucide-react";
import { useEffect, useState } from "react";
import equipe from "@/assets/babi-equipe.asset.json";
import production from "@/assets/babi-production.asset.json";
import engagement from "@/assets/babi-engagement.asset.json";

const description = "Babi-Industrie : célébrer l’excellence dans la transformation alimentaire en Guinée. Découvrez notre savoir-faire et nos engagements.";
export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "Babi-Industrie | L’excellence se cultive, ensemble." },
    { name: "description", content: description },
    { property: "og:title", content: "Babi-Industrie | L’excellence se cultive, ensemble." },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }), component: Index,
});
const navigation = [ ["Notre maison", "maison"], ["Nos produits", "produits"], ["Notre savoir-faire", "savoir-faire"], ["Nos engagements", "engagements"] ] as const;
function Index() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => { setReady(true); }, []);
  return <div className="babi-site">
    <div className="top-note">Une ambition guinéenne. Une exigence sans frontières.</div>
    <header className="site-header">
      <a href="#accueil" aria-label="Babi-industrie, accueil" className="wordmark">Babi<span>—</span><small>industrie</small></a>
      <nav aria-label="Navigation principale" className="desktop-nav">{navigation.map(([name, id]) => <a key={id} href={`#${id}`}>{name}</a>)}</nav>
      <a href="#contact" className="header-contact">Parlons ensemble <ArrowUpRight size={16}/></a>
      <button className="menu-toggle" aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"} aria-expanded={menuOpen} aria-controls="mobile-navigation" data-testid={ready ? "navigation-ready" : "navigation-loading"} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X/> : <Menu/>}</button>
    </header>
    {menuOpen && <nav id="mobile-navigation" aria-label="Navigation mobile" className="mobile-nav">{navigation.map(([name, id]) => <a key={id} href={`#${id}`} onClick={() => setMenuOpen(false)}>{name}<ArrowUpRight size={18}/></a>)}<a href="#contact" onClick={() => setMenuOpen(false)}>Parlons ensemble <ArrowUpRight size={18}/></a></nav>}
    <main>
      <section id="accueil" className="hero section-wrap">
        <div className="hero-copy"><p className="eyebrow"><span/> LE GOÛT DE L’EXCELLENCE</p>
          <h1>L’excellence<br/>se cultive,<br/><em>ensemble.</em></h1>
          <p className="hero-description">En Guinée, nous transformons le meilleur de l’alimentation en une ambition commune : bien nourrir, mieux vivre.</p>
          <a className="button-primary" href="#maison">Découvrez Babi-Industrie <ArrowUpRight size={19}/></a>
          <a className="hero-bottom" href="#savoir-faire"><span className="circle-arrow"><ArrowDown size={17}/></span> Des femmes, des hommes, un savoir-faire.</a>
        </div>
        <div className="hero-visual"><img src={equipe.url} alt="L’équipe Babi-Industrie au travail sur la ligne de production alimentaire" width={433} height={232} fetchPriority="high"/>
          <div className="visual-caption"><span>ANCRÉS EN GUINÉE</span><span>Tournés vers l’avenir <ArrowUpRight size={16}/></span></div>
          <div className="visual-label"><span>Notre force ?</span><strong>Celles et ceux<br/>qui font Babi.</strong></div>
          <div className="photo-number">01 / L’HUMAIN AU CŒUR</div>
        </div>
      </section>
      <div className="values-strip"><span><Sprout size={19}/> L’excellence alimentaire</span><i/><span><ShieldCheck size={19}/> La qualité, au quotidien</span><i/><span><Leaf size={19}/> Un avenir plus responsable</span></div>
      <section id="maison" className="intro section-wrap section-space"><div><p className="eyebrow"><span/> NOTRE MAISON</p><h2>Une industrie.<br/>Une conviction.<br/><em>Le meilleur pour tous.</em></h2></div><div className="intro-copy"><p className="lead">Célébrer l’excellence dans la transformation alimentaire.</p><p>Chez Babi-Industrie, notre mission est de promouvoir l’excellence pour offrir des produits de qualité, respectueux de la santé et de l’environnement.</p><p>Nous allions tradition et innovation, avec une même exigence : mettre notre savoir-faire au service des consommateurs et construire, ensemble, une industrie dont nous pouvons être fiers.</p><a className="text-link" href="#savoir-faire">Entrez dans notre univers <ArrowUpRight size={18}/></a></div></section>
      <section id="savoir-faire" className="craft section-wrap"><div className="craft-photo"><img src={production.url} alt="Des produits Babi sur une ligne de conditionnement" width={435} height={217} loading="lazy"/><span className="photo-tag">LA PASSION DU TRAVAIL BIEN FAIT</span></div><div className="craft-content"><p className="eyebrow"><span/> NOTRE SAVOIR-FAIRE</p><h2>Du soin à chaque étape.<br/><em>Du goût à l’arrivée.</em></h2><p>La qualité alimentaire est au cœur de notre mission. Du choix des ingrédients à la transformation, notre engagement se traduit par l’attention portée à chaque geste.</p><div className="craft-line"><span>01</span><div><h3>Une fabrication exigeante</h3><p>Des procédés rigoureux, au service de la qualité.</p></div></div><div className="craft-line"><span>02</span><div><h3>Un savoir-faire humain</h3><p>Des équipes qui donnent du sens à notre ambition.</p></div></div><a className="text-link" href="#produits">L’alimentation qui nous rassemble <ArrowUpRight size={18}/></a></div></section>
      <section id="produits" className="product-section section-wrap section-space"><div className="section-heading"><div><p className="eyebrow"><span/> NOS PRODUITS</p><h2>Le bon se partage.<br/><em>Chaque jour.</em></h2></div><p>Des produits alimentaires pensés pour accompagner les moments simples et essentiels de la vie.</p></div><div className="product-banner"><img src={production.url} alt="Conditionnement des produits alimentaires Babi-Industrie" width={435} height={217} loading="lazy"/><div><span className="eyebrow">DE NOTRE SAVOIR-FAIRE À VOTRE TABLE</span><h3>La qualité est<br/>notre signature.</h3><a href="#engagements">Découvrez ce qui nous anime <ArrowUpRight size={20}/></a></div></div></section>
      <section id="engagements" className="pact-section"><div className="section-wrap pact-inner"><div className="pact-intro"><p className="eyebrow"><span/> B! PACT · NOS ENGAGEMENTS</p><h2>Bien nourrir.<br/>Mieux agir.<br/><em>Aller plus loin.</em></h2><p>Notre ambition ne s’arrête pas à nos produits. Elle s’exprime dans notre engagement pour l’excellence, la santé et l’environnement.</p><a href="#carrieres" className="button-light">Une ambition à partager <ArrowUpRight size={18}/></a></div><div className="pact-values">{[{icon: ShieldCheck, title:"L’excellence", text:"Placer la qualité et le soin au cœur de notre transformation alimentaire."},{icon: Sprout,title:"La santé",text:"Faire du bien-être de nos consommateurs une priorité quotidienne."},{icon: Leaf,title:"L’environnement",text:"Avancer vers une industrie plus responsable et un avenir durable."}].map(({icon:Icon,title,text}, i) => <div className="pact-value" key={title}><Icon size={25} strokeWidth={1.4}/><div><h3>{title}</h3><p>{text}</p></div><span>0{i+1}</span></div>)}</div></div></section>
      <section id="carrieres" className="careers section-wrap section-space"><div className="careers-image"><img src={engagement.url} alt="Un collaborateur Babi-Industrie dans l’atelier de fabrication" width={222} height={209} loading="lazy"/></div><div><p className="eyebrow"><span/> GRANDIR ENSEMBLE</p><h2>Votre talent.<br/>Notre ambition.<br/><em>Un avenir commun.</em></h2><p>Travailler chez nous, c’est contribuer à offrir des produits de qualité et avoir un impact positif sur soi-même, sur les autres et sur l’environnement.</p><details className="career-details"><summary>Nos opportunités <ArrowRight size={18}/></summary><p>Les offres d’emploi seront présentées ici dès leur transmission par l’équipe Babi-Industrie.</p></details></div></section>
      <section id="contact" className="contact-section section-wrap"><p className="eyebrow"><span/> UNE CONVERSATION, UN DÉBUT</p><div><h2>Construisons la suite.<br/><em>Ensemble.</em></h2><p>Partenaires, talents, consommateurs : votre place est dans cette histoire.<br/><span>Nos coordonnées officielles seront ajoutées prochainement.</span></p></div></section>
    </main>
    <footer className="site-footer section-wrap"><a className="wordmark" href="#accueil">Babi<span>—</span><small>industrie</small></a><p>L’excellence se cultive, ensemble.</p><span>© {new Date().getFullYear()} Babi-Industrie · Guinée</span><a href="#accueil" aria-label="Retour en haut"><ArrowUpRight size={22}/></a></footer>
  </div>;
}
