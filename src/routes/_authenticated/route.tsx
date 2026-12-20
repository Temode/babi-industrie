import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

/* Pages réservées aux personnes connectées. La session vit dans le navigateur : pas de rendu serveur ici. */
export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) throw redirect({ to: "/auth" });
    const { data: ligne } = await supabase.from("user_roles").select("role").eq("user_id", data.user.id).maybeSingle();
    return { user: { id: data.user.id, email: data.user.email ?? "" }, role: ligne?.role ?? null };
  },
  component: () => <Outlet />,
});
