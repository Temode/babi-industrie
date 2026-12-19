import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, type UIEvent } from "react";
import logo from "@/assets/babi-logo.asset.json";
import production from "@/assets/babi-production.asset.json";
import tomate from "@/assets/babi-tomate.webp.asset.json";
import vigne from "@/assets/babi-vigne.webp.asset.json";
import convoyeur from "@/assets/babi-convoyeur.webp.asset.json";
import labo from "@/assets/babi-labo.webp.asset.json";
import atelier from "@/assets/babi-atelier.webp.asset.json";
import ligne from "@/assets/babi-ligne.webp.asset.json";

const title = "Babi-Industrie | L’excellence, du champ à la table";
const description =
  "Babi-Industrie, transformation alimentaire en Guinée : des produits de qualité supérieure, respectueux de la santé et de l’environnement.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const menu = ["Accueil", "À propos", "Nos produits", "Fabrication", "Qualité", "Actualité", "Contact"] as const;

/* Les pages du menu n’existent pas encore : liens visibles mais inactifs. */
function Soon({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <a role="link" aria-disabled="true" className={className}>
      {children}
    </a>
  );
}

const Star = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8L3.5 9.2l5.9-.9z" />
  </svg>
);
const Heart = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />
  </svg>
);
const Leaf = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M5 19c8 0 14-6 14-14C11 5 5 10 5 17v2zM5 19l7-7" />
  </svg>
);
const Team = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="9" cy="8" r="3.5" />
    <path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M16 4.5a3.5 3.5 0 0 1 0 7M21 20c0-3-2-5.4-4.5-5.9" />
  </svg>
);

function Index() {
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  /* Téléphone : pastille de l’étape visible dans le carrousel. */
  const [step, setStep] = useState(0);
  const onSlide = (e: UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const atEnd = el.scrollLeft >= el.scrollWidth - el.clientWidth - 2;
    setStep(atEnd && el.scrollLeft > 0 ? 2 : Math.min(2, Math.round(el.scrollLeft / 314)));
  };
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div id="top" className="bb antialiased">
      <nav className="bb-nav" aria-label="Navigation principale">
        <div className="bb-wrap">
          <img className="bb-logo" src={logo.url} alt="Babi" width={84} height={46} />
          <div className="bb-menu">
            {menu.map((name, i) =>
              i === 0 ? (
                <a key={name} className="on" aria-current="page" href="#top">
                  {name}
                </a>
              ) : (
                <Soon key={name}>{name}</Soon>
              ),
            )}
          </div>
          <Soon className="bb-btn red bb-nav-cta">Nous contacter</Soon>
          <button
            type="button"
            className="bb-burger"
            aria-label="Ouvrir le menu"
            aria-expanded={open}
            aria-controls="menu-mobile"
            data-testid={ready ? "menu-ready" : "menu-loading"}
            onClick={() => setOpen(true)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 7h16M4 12h16M4 17h10" />
              <path className="ext" d="M14 17h6" />
            </svg>
          </button>
        </div>
      </nav>

      {open && (
        <div id="menu-mobile" className="bb-mobile" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="bb-mobile-top">
            <img className="bb-logo" src={logo.url} alt="Babi" width={84} height={46} />
            <button type="button" className="bb-burger" aria-label="Fermer le menu" autoFocus onClick={() => setOpen(false)}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>
          <div className="bb-mobile-links">
            {menu.map((name, i) =>
              i === 0 ? (
                <a key={name} className="on" aria-current="page" href="#top" onClick={() => setOpen(false)}>
                  {name}<span aria-hidden="true">→</span>
                </a>
              ) : (
                <Soon key={name}>{name}<span aria-hidden="true">→</span></Soon>
              ),
            )}
          </div>
          <div className="bb-mobile-bottom">
            <Soon className="bb-btn red">Nous contacter <span aria-hidden="true">↗</span></Soon>
            <p>Babi-Industrie · République de Guinée</p>
          </div>
        </div>
      )}

      <main>
        <section className="bb-hero">
          <div className="bb-wrap bb-top">
            <div>
              <span className="bb-kicker">
                Transformation alimentaire<span className="bb-d">&nbsp;· Guinée</span>
              </span>
              <h1>
                L’excellence,<em>du champ à&nbsp;la&nbsp;table.</em>
              </h1>
              <p className="bb-lead">
                Des produits de qualité supérieure, respectueux de la santé et de l’environnement, fabriqués avec rigueur, entre
                tradition et innovation.
              </p>
              <div className="bb-ctas">
                <Soon className="bb-btn red">
                  Découvrir nos produits{" "}
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </Soon>
                <Soon className="bb-btn line">Notre engagement</Soon>
              </div>
            </div>
            <div className="bb-panel">
              <img className="bb-tomato" src={tomate.url} alt="Tomates fraîches" width={1342} height={977} fetchPriority="high" />
              <div className="bb-prod">
                <img
                  className="ph"
                  src={production.url}
                  alt="Pots de concentré de tomate Babi sur la ligne de production"
                  width={280}
                  height={150}
                />
                <div>
                  <b>Nos produits</b>
                  <span>
                    Voir la gamme Babi <i className="bb-d">→</i>
                  </span>
                </div>
                <i aria-hidden="true">→</i>
              </div>
            </div>
          </div>
          <div className="bb-wrap bb-pillars">
            <div>
              <Star />
              <p>
                <b>L’excellence</b>
                <span>Des processus de fabrication rigoureux</span>
              </p>
            </div>
            <div>
              <Heart />
              <p>
                <b>La santé</b>
                <span>Des produits respectueux du consommateur</span>
              </p>
            </div>
            <div>
              <Leaf />
              <p>
                <b>L’environnement</b>
                <span>Pour un avenir plus responsable</span>
              </p>
            </div>
          </div>
        </section>

        <section className="bb-chain">
          <div className="bb-wrap">
            <div className="bb-head">
              <div>
                <span className="bb-kicker">Notre savoir-faire</span>
                <h2>
                  Du champ <br />à la table, <em>sans&nbsp;détour.</em>
                </h2>
              </div>
              <p className="bb-lead">
                Chaque étape est suivie, du choix des matières premières jusqu’au produit qui arrive chez vous.
              </p>
            </div>
            <div className="bb-track" aria-hidden="true">
              <span className={step === 0 ? undefined : "off"}>1</span>
              <i />
              <span className={step === 1 ? undefined : "off"}>2</span>
              <i />
              <span className={step === 2 ? undefined : "off"}>3</span>
            </div>
            <div className="bb-steps" onScroll={onSlide} data-testid="etapes">
              <div className="bb-step">
                <img className="im" src={vigne.url} alt="Tomates mûres sur la vigne" width={1200} height={1800} loading="lazy" />
                <span className="dot">1</span>
                <div className="card">
                  <h3>La sélection</h3>
                  <p>Des matières premières choisies pour leur qualité.</p>
                  <Soon>À propos →</Soon>
                </div>
              </div>
              <div className="bb-step">
                <img
                  className="im"
                  src={convoyeur.url}
                  alt="Tomates sur un convoyeur de fabrication"
                  width={1200}
                  height={1800}
                  loading="lazy"
                  style={{ objectPosition: "center 60%" }}
                />
                <span className="dot">2</span>
                <div className="card">
                  <h3>La fabrication</h3>
                  <p>Des processus rigoureux, entre tradition et innovation.</p>
                  <Soon>Notre fabrication →</Soon>
                </div>
              </div>
              <div className="bb-step">
                <img
                  className="im"
                  src={labo.url}
                  alt="Contrôle qualité en laboratoire"
                  width={1200}
                  height={794}
                  loading="lazy"
                  style={{ objectPosition: "62% center" }}
                />
                <span className="dot">3</span>
                <div className="card">
                  <h3>La qualité</h3>
                  <p>Des produits contrôlés avant d’arriver chez vous.</p>
                  <Soon>Qualité et certification →</Soon>
                </div>
              </div>
            </div>
            <p className="bb-swipe">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
              Faites glisser pour voir les 3 étapes
            </p>
          </div>
        </section>

        <section className="bb-pact">
          <div className="bb-wrap">
            <div>
              <div className="mark" aria-hidden="true">
                B<i>!</i>
              </div>
              <h2>
                B! PACT : notre engagement pour le <span style={{ whiteSpace: "nowrap" }}>bien-être</span> de tous.
              </h2>
              <p className="bb-lead">
                Nous plaçons la qualité et le bien-être au cœur de notre mission : nos produits, nos équipes et notre
                environnement.
              </p>
              <div className="eng">
                <div>
                  <Star />
                  <p>
                    <b>Nos produits</b>
                    <span>Une attention portée à chaque étape</span>
                  </p>
                </div>
                <div>
                  <Team />
                  <p>
                    <b>Nos équipes</b>
                    <span>Un travail qui a un impact positif</span>
                  </p>
                </div>
                <div>
                  <Leaf />
                  <p>
                    <b>Notre environnement</b>
                    <span>Vers un avenir plus responsable</span>
                  </p>
                </div>
              </div>
            </div>
            <div className="photo">
              <img src={atelier.url} alt="Équipe Babi-Industrie dans l’atelier" width={1400} height={933} loading="lazy" />
              <div className="stamp">
                <b>Ensemble, plus responsables.</b>
                <span>
                  <span className="bb-d">Découvrez nos</span>
                  <span className="bb-m">Nos</span> engagements <span className="nw">B! PACT →</span>
                </span>
              </div>
            </div>
          </div>
        </section>

        <section className="bb-jobs">
          <div className="bb-wrap">
            <img className="ph" src={ligne.url} alt="Ligne de production Babi-Industrie" width={1400} height={933} loading="lazy" />
            <div className="card">
              <span className="bb-kicker">Rejoindre Babi</span>
              <h2>Rejoignez une entreprise engagée.</h2>
              <p>Travailler chez nous, c’est avoir un impact positif sur soi-même, sur les autres et sur l’environnement.</p>
              <div className="bb-ctas">
                <Soon className="bb-btn white">Nos offres d’emploi</Soon>
                <Soon className="bb-btn line">Pourquoi Babi-Industrie</Soon>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="bb-footer">
        <div className="bb-wrap">
          <div className="fgrid">
            <div className="fbrand">
              <div className="flogo">
                <img src={logo.url} alt="Babi" width={82} height={45} loading="lazy" />
              </div>
              <p>L’excellence dans la transformation alimentaire, au cœur de nos engagements.</p>
              <small>République de Guinée</small>
            </div>
            <div className="fcol">
              <h4>Découvrir Babi</h4>
              <Soon>À propos</Soon>
              <Soon>Nos produits</Soon>
              <Soon>Notre fabrication</Soon>
              <Soon>Actualité</Soon>
            </div>
            <div className="fcol">
              <h4>Nos engagements</h4>
              <Soon>B! PACT</Soon>
              <Soon>Qualité et certification</Soon>
              <Soon>Rejoindre Babi</Soon>
            </div>
            <div className="fcta">
              <h3>Échangeons.</h3>
              <p>Découvrez notre entreprise et nos engagements.</p>
              <Soon className="bb-btn white">
                Nous contacter{" "}
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                  <path d="M7 17L17 7M9 7h8v8" />
                </svg>
              </Soon>
            </div>
          </div>
          <div className="legal">
            <span>
              © 2026 Babi-Industrie<span className="bb-d">. Tous droits réservés.</span>
            </span>
            <a href="#top">Retour en haut ↑</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
