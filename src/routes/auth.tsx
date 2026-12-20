import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import logo from "@/assets/babi-logo.asset.json";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/auth")({
  head: () => ({ meta: [{ title: "Connexion | Babi-Industrie" }, { name: "robots", content: "noindex" }] }),
  component: Connexion,
});

type Mode = "connexion" | "premiere" | "oubli";
const titres: Record<Mode, string> = { connexion: "Connexion", premiere: "Première connexion", oubli: "Mot de passe oublié" };

function Connexion() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>("connexion");
  const [email, setEmail] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [erreur, setErreur] = useState("");
  const [info, setInfo] = useState("");
  const [envoi, setEnvoi] = useState(false);

  /* Déjà connecté : on va directement au back-office. */
  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => { if (data.session) void navigate({ to: "/admin", replace: true }); });
  }, [navigate]);

  const changer = (m: Mode) => { setMode(m); setErreur(""); setInfo(""); };

  async function envoyer(e: FormEvent) {
    e.preventDefault();
    setErreur(""); setInfo(""); setEnvoi(true);
    try {
      const adresse = email.trim().toLowerCase();
      if (mode === "connexion") {
        const { error } = await supabase.auth.signInWithPassword({ email: adresse, password: motDePasse });
        if (error) { setErreur(/not confirmed/i.test(error.message) ? "Confirmez d’abord votre adresse avec le lien reçu par e-mail." : "Adresse ou mot de passe incorrect."); return; }
        void navigate({ to: "/admin", replace: true });
      } else if (mode === "premiere") {
        if (motDePasse.length < 8) { setErreur("Le mot de passe doit compter au moins 8 caractères."); return; }
        const { data, error } = await supabase.auth.signUp({ email: adresse, password: motDePasse, options: { emailRedirectTo: `${window.location.origin}/auth` } });
        if (error) {
          setErreur(/database error|non autoris/i.test(error.message)
            ? "Cette adresse ne fait pas partie de l’équipe. Demandez à un administrateur de vous ajouter."
            : /password/i.test(error.message) ? "Ce mot de passe est trop simple ou trop connu. Choisissez-en un autre."
            : /invalid/i.test(error.message) ? "Cette adresse e-mail n’est pas valide." : "La création du compte n’a pas abouti. Réessayez dans un instant.");
          return;
        }
        if (data.session) { void navigate({ to: "/admin", replace: true }); return; }
        if (data.user?.identities?.length === 0) { setErreur("Un compte existe déjà pour cette adresse. Connectez-vous, ou utilisez « Mot de passe oublié »."); return; }
        setInfo("Votre compte est créé. Ouvrez l’e-mail que nous venons de vous envoyer et cliquez sur le lien de confirmation, puis connectez-vous.");
        setMode("connexion"); setMotDePasse("");
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(adresse, { redirectTo: `${window.location.origin}/reset-password` });
        if (error) { setErreur("L’envoi n’a pas abouti. Réessayez dans un instant."); return; }
        setInfo("Si cette adresse a un compte, un e-mail vient de lui être envoyé avec un lien pour choisir un nouveau mot de passe.");
      }
    } finally { setEnvoi(false); }
  }

  return <main className="flex min-h-screen items-center justify-center px-4 py-10">
    <div className="w-full max-w-md rounded-2xl border bg-card p-8 shadow-sm">
      <img src={logo.url} alt="Babi" width={84} height={46} className="mb-6 h-[46px] w-auto" />
      <p className="text-sm font-medium text-muted-foreground">Back-office du journal</p>
      <h1 className="mt-1 text-2xl font-extrabold tracking-tight">{titres[mode]}</h1>
      {mode === "premiere" && <p className="mt-2 text-sm text-muted-foreground">Réservé aux adresses ajoutées à l’équipe. Choisissez votre mot de passe personnel.</p>}
      <form onSubmit={e => void envoyer(e)} className="mt-6 space-y-4" noValidate>
        <div className="space-y-2">
          <Label htmlFor="email">Adresse e-mail</Label>
          <Input id="email" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} />
        </div>
        {mode !== "oubli" && <div className="space-y-2">
          <Label htmlFor="mdp">{mode === "premiere" ? "Choisissez un mot de passe" : "Mot de passe"}</Label>
          <Input id="mdp" type="password" autoComplete={mode === "premiere" ? "new-password" : "current-password"} required value={motDePasse} onChange={e => setMotDePasse(e.target.value)} />
        </div>}
        {erreur && <p role="alert" className="text-sm font-medium text-destructive">{erreur}</p>}
        {info && <p role="status" className="rounded-lg bg-secondary p-3 text-sm">{info}</p>}
        <Button type="submit" className="w-full" disabled={envoi || !email.trim() || (mode !== "oubli" && !motDePasse)}>
          {mode === "connexion" ? "Se connecter" : mode === "premiere" ? "Créer mon compte" : "Recevoir le lien"}
        </Button>
      </form>
      <div className="mt-6 flex flex-col gap-2 text-sm">
        {mode !== "connexion" && <button type="button" className="text-left font-medium text-primary underline-offset-4 hover:underline" onClick={() => changer("connexion")}>J’ai déjà un compte : me connecter</button>}
        {mode !== "premiere" && <button type="button" className="text-left font-medium text-primary underline-offset-4 hover:underline" onClick={() => changer("premiere")}>Première connexion : créer mon mot de passe</button>}
        {mode !== "oubli" && <button type="button" className="text-left font-medium text-primary underline-offset-4 hover:underline" onClick={() => changer("oubli")}>Mot de passe oublié ?</button>}
      </div>
    </div>
  </main>;
}
