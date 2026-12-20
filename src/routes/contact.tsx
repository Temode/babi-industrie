import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { erreursDe, sujets, type Champ, type Sujet } from "@/lib/contact";

const title = "Contact | Babi-Industrie";
const description = "Une commande, un partenariat, une question sur nos produits ou une candidature : écrivez à Babi-Industrie, notre équipe vous répond.";
export const Route = createFileRoute("/contact")({
  head: () => ({ meta: [{ title }, { name: "description", content: description }, { property: "og:title", content: title }, { property: "og:description", content: description }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: Contact,
});

const TELEPHONE = "+224 611 88 09 09";
const EMAIL = "contact@babiindustrie.com";

const questions = [
  { q: "Où trouver les produits Babi ?", r: "Le double concentré Babi est distribué auprès des grossistes et commerçants de Conakry et de l’intérieur du pays. Écrivez-nous pour connaître le point de vente le plus proche." },
  { q: "Comment devenir distributeur ?", r: "Choisissez « La distribution » dans le formulaire et présentez votre activité : votre zone, votre type de commerce et les volumes envisagés. Notre équipe commerciale vous recontacte pour étudier votre demande." },
  { q: "Comment conserver le concentré après ouverture ?", r: "Refermez bien l’emballage, ou transvasez le concentré dans un récipient propre et fermé, puis conservez-le au frais. Utilisez-le dans les jours qui suivent l’ouverture." },
  { q: "Puis-je envoyer une candidature spontanée ?", r: "Oui. Choisissez « Le recrutement » dans le formulaire, présentez-vous et indiquez le poste ou le domaine qui vous intéresse. Notre équipe vous recontactera." },
];

const Arrow = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>;
const vide = { nom: "", entreprise: "", telephone: "", email: "", message: "" };
type Etat = "saisie" | "envoye" | "inactif";

function Formulaire() {
  const [sujet, setSujet] = useState<Sujet>("Une commande");
  const [v, setV] = useState(vide);
  const [erreurs, setErreurs] = useState<Partial<Record<Champ, string>>>({});
  const [etat, setEtat] = useState<Etat>("saisie");
  const champ = (k: keyof typeof vide) => ({
    id: `contact-${k}`, name: k, value: v[k],
    onChange: (e: { target: { value: string } }) => { setV(p => ({ ...p, [k]: e.target.value })); if (erreurs[k]) setErreurs(({ [k]: _, ...rest }) => rest); },
    "aria-invalid": erreurs[k] ? true : undefined,
    "aria-describedby": erreurs[k] ? `contact-${k}-erreur` : undefined,
  });
  const Erreur = ({ k }: { k: Champ }) => erreurs[k] ? <span className="err" id={`contact-${k}-erreur`} role="alert">{erreurs[k]}</span> : null;

  const envoyer = (e: FormEvent) => {
    e.preventDefault();
    const err = erreursDe({ sujet, ...v });
    setErreurs(err);
    const premier = Object.keys(err)[0];
    if (premier) { document.getElementById(`contact-${premier}`)?.focus(); return; }
    // L’envoi sera branché quand le propriétaire aura choisi comment recevoir les messages.
    setEtat("inactif");
  };

  if (etat === "envoye") {
    return <div className="bc-form bc-done" role="status">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
      <h2>Message envoyé.</h2>
      <p className="sub">Merci, votre demande nous est bien parvenue. Nous vous répondons dans les meilleurs délais.</p>
      <button type="button" className="bb-btn line" onClick={() => { setV(vide); setSujet("Une commande"); setEtat("saisie"); }}>Envoyer un autre message</button>
    </div>;
  }

  return <form className="bc-form" onSubmit={envoyer} noValidate aria-labelledby="contact-titre">
    <h2 id="contact-titre">Écrivez-nous.</h2>
    <p className="sub">Nous vous répondons dans les meilleurs délais.</p>
    <span className="lbl" id="contact-sujet">Votre demande concerne</span>
    <div className="subj" role="radiogroup" aria-labelledby="contact-sujet">
      {sujets.map(s => <button key={s} type="button" role="radio" aria-checked={sujet === s} className={sujet === s ? "on" : undefined} onClick={() => setSujet(s)}>{s}</button>)}
    </div>
    <div className="row2">
      <label className="f"><span className="lbl">Nom et prénom</span><input type="text" autoComplete="name" placeholder="Votre nom" maxLength={100} required {...champ("nom")} /><Erreur k="nom" /></label>
      <label className="f"><span className="lbl">Entreprise (facultatif)</span><input type="text" autoComplete="organization" placeholder="Nom de l’entreprise" maxLength={120} {...champ("entreprise")} /><Erreur k="entreprise" /></label>
    </div>
    <div className="row2">
      <label className="f"><span className="lbl">Téléphone</span><input type="tel" inputMode="tel" autoComplete="tel" placeholder="+224" maxLength={30} required {...champ("telephone")} onFocus={() => { if (!v.telephone) setV(p => ({ ...p, telephone: "+224 " })); }} onBlur={() => { if (v.telephone.trim() === "+224") setV(p => ({ ...p, telephone: "" })); }} /><Erreur k="telephone" /></label>
      <label className="f"><span className="lbl">E-mail</span><input type="email" autoComplete="email" placeholder="vous@exemple.com" maxLength={255} required {...champ("email")} /><Erreur k="email" /></label>
    </div>
    <label className="f"><span className="lbl">Message</span><textarea placeholder="Décrivez votre demande…" maxLength={2000} required {...champ("message")} /><Erreur k="message" /></label>
    {etat === "inactif" && <p className="bc-note" role="alert">L’envoi en ligne n’est pas encore activé. En attendant, appelez-nous au <a href={`tel:${TELEPHONE.replace(/\s/g, "")}`}>{TELEPHONE}</a> ou écrivez à <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.</p>}
    <div className="send">
      <p>Vos informations servent uniquement à vous répondre.</p>
      <button type="submit" className="bb-btn red">Envoyer le message <Arrow /></button>
    </div>
  </form>;
}

function Contact() {
  const [ouverte, setOuverte] = useState<number | null>(0);
  return <main className="bb-contact">
    <section className="bc-ct">
      <div className="bb-wrap">
        <nav className="bc-crumb" aria-label="Fil d’Ariane"><Link to="/">Accueil</Link><span aria-hidden="true">›</span><b aria-current="page">Contact</b></nav>
        <div className="g">
          <div className="intro">
            <span className="bb-kicker">Contact</span>
            <h1>Parlons&#8209;en<em>.</em></h1>
            <p className="bb-lead">Une commande, un partenariat, une question sur nos produits ou une candidature : notre équipe vous répond.</p>
          </div>
          <Formulaire />
          <div className="bc-coords">
            <div><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" /></svg><p><small>Téléphone</small><b><a href={`tel:${TELEPHONE.replace(/\s/g, "")}`}>{TELEPHONE}</a></b></p></div>
            <div><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></svg><p><small>E-mail</small><b><a href={`mailto:${EMAIL}`}>{EMAIL}</a></b></p></div>
            <div><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z" /><circle cx="12" cy="10" r="2.5" /></svg><p><small>Adresse</small><b>Conakry, République de Guinée</b></p></div>
            <div><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg><p><small>Horaires</small><b>Lundi au vendredi, 8 h – 17 h</b></p></div>
          </div>
        </div>
      </div>
    </section>

    <section className="bc-faq">
      <div className="bb-wrap g">
        <div><span className="bb-kicker">Questions fréquentes</span><h2>Une réponse <em>tout de suite.</em></h2></div>
        <div>
          {questions.map((x, i) => <div key={x.q} className={ouverte === i ? "q open" : "q"}>
            <h3><button type="button" className="qt" aria-expanded={ouverte === i} aria-controls={`faq-${i}`} onClick={() => setOuverte(ouverte === i ? null : i)}><b>{x.q}</b><span className="pm" aria-hidden="true">{ouverte === i ? "–" : "+"}</span></button></h3>
            <p id={`faq-${i}`} hidden={ouverte !== i}>{x.r}</p>
          </div>)}
        </div>
      </div>
    </section>
  </main>;
}
