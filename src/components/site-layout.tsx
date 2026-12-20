import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import logo from "@/assets/babi-logo.asset.json";

const menu = ["Accueil", "À propos", "Nos produits", "Fabrication", "Qualité", "Actualité", "Contact"] as const;
export function Soon({ className, children }: { className?: string; children: React.ReactNode }) {
  return <a role="link" aria-disabled="true" className={className}>{children}</a>;
}
function MenuLink({ name, mobile = false, close }: { name: string; mobile?: boolean; close?: () => void }) {
  const path = useRouterState({ select: s => s.location.pathname });
  const content = <>{name}{mobile && <span aria-hidden="true">→</span>}</>;
  const to = name === "Accueil" ? "/" : name === "À propos" ? "/a-propos" : name === "Nos produits" ? "/nos-produits" : name === "Fabrication" ? "/fabrication" : name === "Qualité" ? "/qualite" : name === "Actualité" ? "/actualite" : name === "Contact" ? "/contact" : null;
  if (to) {
    /* Les pages d’un article gardent « Actualité » en rouge dans le menu. */
    const on = path === to || (to !== "/" && path.startsWith(`${to}/`));
    return <Link to={to} className={on ? "on" : ""} aria-current={path === to ? "page" : undefined} onClick={close}>{content}</Link>;
  }
  return <Soon>{content}</Soon>;
}
export function SiteHeader() {
 const [open, setOpen] = useState(false);
 const [ready, setReady] = useState(false);
 useEffect(() => setReady(true), []);
 useEffect(() => {
  if (!open) return;
  const previous = document.body.style.overflow;
  document.body.style.overflow = "hidden";
  const onKey = (e: KeyboardEvent) => { if(e.key === "Escape") setOpen(false); };
  window.addEventListener("keydown", onKey);
  return () => { document.body.style.overflow = previous; window.removeEventListener("keydown", onKey); };
 }, [open]);
 return <>
      <nav className="bb-nav" aria-label="Navigation principale">
        <div className="bb-wrap">
          <img className="bb-logo" src={logo.url} alt="Babi" width={84} height={46} />
          <div className="bb-menu">
            {menu.map(name => <MenuLink key={name} name={name} />)}
          </div>
          <Link to="/contact" className="bb-btn red bb-nav-cta">Nous contacter</Link>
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
            {menu.map(name => <MenuLink key={name} name={name} mobile close={() => setOpen(false)} />)}
          </div>
          <div className="bb-mobile-bottom">
            <Link to="/contact" className="bb-btn red" onClick={() => setOpen(false)}>Nous contacter <span aria-hidden="true">↗</span></Link>
            <p>Babi-Industrie · République de Guinée</p>
          </div>
        </div>
      )}

 </>;
}
export function SiteFooter() { return (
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
              <Link to="/a-propos">À propos</Link>
              <Link to="/nos-produits">Nos produits</Link>
              <Link to="/fabrication">Notre fabrication</Link>
              <Link to="/actualite">Actualité</Link>
            </div>
            <div className="fcol">
              <h4>Nos engagements</h4>
              <Soon>B! PACT</Soon>
              <Link to="/qualite">Qualité et certification</Link>
              <Soon>Rejoindre Babi</Soon>
            </div>
            <div className="fcta">
              <h3>Échangeons.</h3>
              <p>Découvrez notre entreprise et nos engagements.</p>
              <Link to="/contact" className="bb-btn white">
                Nous contacter{" "}
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                  <path d="M7 17L17 7M9 7h8v8" />
                </svg>
              </Link>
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
); }
