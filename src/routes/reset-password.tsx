import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import logo from "@/assets/babi-logo.asset.json";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/reset-password")({
  head: () => ({ meta: [{ title: "Nouveau mot de passe | Babi-Industrie" }, { name: "robots", content: "noindex" }] }),
  component: NouveauMotDePasse,
});

function NouveauMotDePasse() {
  const navigate = useNavigate();
  /* Le lien reçu par e-mail ouvre une session de récupération ; sans elle, le lien est invalide ou expiré. */
  const [etat, setEtat] = useState<"attente" | "pret" | "invalide">("attente");
  const [motDePasse, setMotDePasse] = useState("");
  const [erreur, setErreur] = useState("");
  const [envoi, setEnvoi] = useState(false);

  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => setEtat(data.session ? "pret" : "invalide"));
  }, []);

  async function envoyer(e: FormEvent) {
    e.preventDefault();
    if (motDePasse.length < 8) { setErreur("Le mot de passe doit compter au moins 8 caractères."); return; }
    setErreur(""); setEnvoi(true);
    const { error } = await supabase.auth.updateUser({ password: motDePasse });
    setEnvoi(false);
    if (error) { setErreur(/password/i.test(error.message) ? "Ce mot de passe est trop simple, trop connu ou identique à l’ancien. Choisissez-en un autre." : "Le changement n’a pas abouti. Réessayez dans un instant."); return; }
    void navigate({ to: "/admin", replace: true });
  }

  return <main className="flex min-h-screen items-center justify-center px-4 py-10">
    <div className="w-full max-w-md rounded-2xl border bg-card p-8 shadow-sm">
      <img src={logo.url} alt="Babi" width={84} height={46} className="mb-6 h-[46px] w-auto" />
      <h1 className="text-2xl font-extrabold tracking-tight">Nouveau mot de passe</h1>
      {etat === "attente" && <p className="mt-4 text-sm text-muted-foreground">Vérification du lien…</p>}
      {etat === "invalide" && <>
        <p className="mt-4 text-sm">Ce lien n’est plus valable. Demandez-en un nouveau depuis « Mot de passe oublié ».</p>
        <Button asChild className="mt-6 w-full"><Link to="/auth">Retour à la connexion</Link></Button>
      </>}
      {etat === "pret" && <form onSubmit={e => void envoyer(e)} className="mt-6 space-y-4" noValidate>
        <div className="space-y-2">
          <Label htmlFor="mdp">Choisissez un nouveau mot de passe</Label>
          <Input id="mdp" type="password" autoComplete="new-password" required value={motDePasse} onChange={e => setMotDePasse(e.target.value)} />
        </div>
        {erreur && <p role="alert" className="text-sm font-medium text-destructive">{erreur}</p>}
        <Button type="submit" className="w-full" disabled={envoi || !motDePasse}>Enregistrer</Button>
      </form>}
    </div>
  </main>;
}
