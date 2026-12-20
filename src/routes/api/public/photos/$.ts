import { createFileRoute } from "@tanstack/react-router";
import { clientPublic } from "@/lib/articles.server";

/* Photos des articles : contenu public du site, servi depuis l’espace de stockage. */
export const Route = createFileRoute("/api/public/photos/$")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const nom = params._splat ?? "";
        if (!/^[a-z0-9-]{1,80}\.(webp|jpg|jpeg|png)$/.test(nom)) return new Response("Introuvable", { status: 404 });
        const { data, error } = await clientPublic().storage.from("articles").download(nom);
        if (error || !data) return new Response("Introuvable", { status: 404 });
        return new Response(data.stream(), {
          headers: { "Content-Type": data.type || "application/octet-stream", "Cache-Control": "public, max-age=31536000, immutable" },
        });
      },
    },
  },
});
