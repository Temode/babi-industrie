<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

- Use TanStack Start file-based routes under `src/routes/`, with `index.tsx` as the homepage, because this is the project's fixed web structure.

- Homepage styles live in `src/styles.css` under the `.bb` scope and copy the owner’s mockup reference values verbatim (hex, px) instead of theme tokens, because the owner requires a pixel-faithful reproduction.

- Keep the shared site header and footer around the root Outlet, using `src/components/site-layout.tsx`, so all public pages use consistent navigation without duplicate markup.

- Journal articles live in the Lovable Cloud `articles` table: public pages read published rows through server functions in `src/lib/articles.functions.ts`, the back-office (`/admin`, under `src/routes/_authenticated/`) reads and writes in the browser with the member's session, and shared rules stay pure in `src/lib/articles.ts`, so row-level access rules are the single gate and the logic stays testable.

- Team access is an allow-list (`equipe_membres`) with roles in `user_roles`; member and role changes go only through the `equipe_*` database functions, because sign-up must stay closed to unlisted addresses and one administrator must always remain.

- Article photos sit in the private `articles` storage bucket and are served by exact name through `/api/public/photos/*`, because the workspace blocks public buckets and listing the bucket must stay limited to team members.
