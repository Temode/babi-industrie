import { useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, Outlet, useNavigate } from "@tanstack/react-router";
import logo from "@/assets/babi-logo.asset.json";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({ meta: [{ title: "Back-office | Babi-Industrie" }, { name: "robots", content: "noindex" }] }),
  component: BackOffice,
});

function BackOffice() {
  const { user, role } = Route.useRouteContext();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  async function deconnecter() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    void navigate({ to: "/auth", replace: true });
  }

  const lien = "rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-foreground data-[status=active]:bg-secondary data-[status=active]:text-foreground";
  return <>
    <header className="border-b bg-card">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
        <Link to="/admin" className="flex items-center gap-3">
          <img src={logo.url} alt="Babi" width={58} height={32} className="h-8 w-auto" />
          <span className="text-sm font-bold">Back-office</span>
        </Link>
        {role && <nav className="flex items-center gap-1" aria-label="Back-office">
          <Link to="/admin" activeOptions={{ exact: true }} className={lien}>Articles</Link>
          {role === "admin" && <Link to="/admin/equipe" className={lien}>Équipe</Link>}
          <Link to="/actualite" className={lien}>Voir le site</Link>
        </nav>}
        <div className="ml-auto flex min-w-0 items-center gap-3">
          <span className="hidden truncate text-sm text-muted-foreground sm:block">{user.email}</span>
          <Button variant="outline" size="sm" onClick={() => void deconnecter()}>Se déconnecter</Button>
        </div>
      </div>
    </header>
    <main className="mx-auto max-w-6xl px-4 py-8">
      {role ? <Outlet /> : <div className="mx-auto max-w-md py-16 text-center">
        <h1 className="text-2xl font-extrabold tracking-tight">Accès non autorisé</h1>
        <p className="mt-3 text-sm text-muted-foreground">Le compte {user.email} ne fait pas partie de l’équipe du journal. Demandez à un administrateur de vous ajouter.</p>
      </div>}
    </main>
  </>;
}
