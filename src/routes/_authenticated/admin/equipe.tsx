import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, redirect, useRouter } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { equipeQuery } from "@/lib/admin-articles";

type Role = "admin" | "redacteur";
const estRole = (v: string): v is Role => v === "admin" || v === "redacteur";

export const Route = createFileRoute("/_authenticated/admin/equipe")({
  /* Écran réservé aux administrateurs ; les règles d’accès le garantissent aussi côté données. */
  beforeLoad: ({ context }) => { if (context.role !== "admin") throw redirect({ to: "/admin" }); },
  loader: ({ context }) => context.queryClient.ensureQueryData(equipeQuery),
  component: Equipe,
  errorComponent: () => <p role="alert" className="text-sm text-destructive">L’équipe ne s’affiche pas. Rechargez la page dans un instant.</p>,
  notFoundComponent: () => <p>Page introuvable.</p>,
});

function ChoixRole({ value, onChange, id, label }: { value: Role; onChange: (r: Role) => void; id?: string; label: string }) {
  return <Select value={value} onValueChange={v => { if (estRole(v)) onChange(v); }}>
    <SelectTrigger {...(id ? { id } : {})} aria-label={label} className="w-44"><SelectValue /></SelectTrigger>
    <SelectContent><SelectItem value="redacteur">Rédacteur</SelectItem><SelectItem value="admin">Administrateur</SelectItem></SelectContent>
  </Select>;
}

function Equipe() {
  const { data: membres } = useSuspenseQuery(equipeQuery);
  const { user } = Route.useRouteContext();
  const queryClient = useQueryClient();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role>("redacteur");
  const fin = {
    /* Un changement de rôle peut concerner le compte connecté : on relit aussi ses droits. */
    onSuccess: async () => { await queryClient.invalidateQueries({ queryKey: ["admin", "equipe"] }); await router.invalidate(); },
    onError: (e: Error) => { toast.error(e.message); },
  };

  const ajouter = useMutation({
    mutationFn: async (v: { email: string; role: Role }) => { const { error } = await supabase.rpc("equipe_ajouter", { _email: v.email, _role: v.role }); if (error) throw new Error(error.message); },
    ...fin,
    onSuccess: async () => { setEmail(""); setRole("redacteur"); toast.success("Membre ajouté."); await fin.onSuccess(); },
  });
  const changer = useMutation({
    mutationFn: async (v: { email: string; role: Role }) => { const { error } = await supabase.rpc("equipe_definir_role", { _email: v.email, _role: v.role }); if (error) throw new Error(error.message); },
    ...fin,
  });
  const retirer = useMutation({
    mutationFn: async (adresse: string) => { const { error } = await supabase.rpc("equipe_retirer", { _email: adresse }); if (error) throw new Error(error.message); },
    ...fin,
  });

  const envoyer = (e: FormEvent) => { e.preventDefault(); if (email.trim()) ajouter.mutate({ email: email.trim(), role }); };

  return <>
    <h1 className="text-3xl font-extrabold tracking-tight">Équipe</h1>
    <p className="mt-1 max-w-2xl text-sm text-muted-foreground">Un administrateur peut ajouter ou retirer des membres. Un rédacteur peut seulement rédiger et publier des articles. Pour transmettre le rôle d’administrateur, donnez-le à un autre membre ; vous pourrez ensuite passer rédacteur.</p>

    <form onSubmit={envoyer} className="mt-6 flex flex-wrap items-end gap-3 rounded-xl border bg-card p-4">
      <div className="min-w-0 flex-1 space-y-2" style={{ minWidth: 220 }}>
        <Label htmlFor="nouveau-membre">Adresse e-mail du nouveau membre</Label>
        <Input id="nouveau-membre" type="email" value={email} onChange={e => setEmail(e.target.value)} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="nouveau-role">Rôle</Label>
        <ChoixRole id="nouveau-role" label="Rôle du nouveau membre" value={role} onChange={setRole} />
      </div>
      <Button type="submit" disabled={ajouter.isPending || !email.trim()}>Ajouter</Button>
      <p className="basis-full text-sm text-muted-foreground">La personne ajoutée ouvre la page de connexion, choisit « Première connexion » et crée son mot de passe personnel.</p>
    </form>

    <ul className="mt-6 divide-y rounded-xl border bg-card" data-testid="liste-equipe">
      {membres.map(m => <li key={m.email} className="grid grid-cols-[minmax(0,1fr)] items-center gap-3 p-4 sm:grid-cols-[minmax(0,1fr)_auto_auto]">
        <div className="min-w-0">
          <p className="truncate font-bold">{m.email}{m.user_id === user.id && <span className="font-normal text-muted-foreground"> (vous)</span>}</p>
          <Badge variant={m.user_id ? "default" : "secondary"} className="mt-1">{m.user_id ? "Compte créé" : "En attente de première connexion"}</Badge>
        </div>
        <ChoixRole label={`Rôle de ${m.email}`} value={m.role} onChange={r => { if (r !== m.role) changer.mutate({ email: m.email, role: r }); }} />
        <AlertDialog>
          <AlertDialogTrigger asChild><Button variant="ghost" size="sm" className="text-destructive hover:text-destructive">Retirer</Button></AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Retirer ce membre ?</AlertDialogTitle>
              <AlertDialogDescription>{m.email} n’aura plus accès au back-office.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Annuler</AlertDialogCancel>
              <AlertDialogAction onClick={() => retirer.mutate(m.email)}>Retirer</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </li>)}
    </ul>
  </>;
}
