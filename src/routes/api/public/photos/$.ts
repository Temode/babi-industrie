import { createFileRoute } from "@tanstack/react-router";

/* Photos des articles, servies par leur nom exact : la liste du stockage reste réservée à l’équipe. */
export const Route = createFileRoute("/api/public/photos/$")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const nom = params._splat ?? "";
        if (!/^[a-z0-9-]{1,80}\.(webp|jpg|jpeg|png)$/.test(nom)) return new Response("Introuvable", { status: 404 });
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data, error } = await supabaseAdmin.storage.from("articles").download(nom);
        if (error || !data) return new Response("Introuvable", { status: 404 });
        return new Response(data.stream(), {
          headers: { "Content-Type": data.type || "application/octet-stream", "Cache-Control": "public, max-age=31536000, immutable" },
        });
      },
    },
  },
});
