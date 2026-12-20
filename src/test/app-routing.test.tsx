import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it("matches the À propos page at /a-propos", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    expect(router.matchRoutes("/a-propos").at(-1)?.routeId).toBe("/a-propos");
  });
  it("matches the Nos produits page at /nos-produits", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    expect(router.matchRoutes("/nos-produits").at(-1)?.routeId).toBe("/nos-produits");
  });
  it("matches the Qualité page at /qualite", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    expect(router.matchRoutes("/qualite").at(-1)?.routeId).toBe("/qualite");
  });
  it("matches the Fabrication page at /fabrication", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    expect(router.matchRoutes("/fabrication").at(-1)?.routeId).toBe("/fabrication");
  });
  it("matches the Actualité page at /actualite", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    expect(router.matchRoutes("/actualite").at(-1)?.routeId).toBe("/actualite");
  });
  it("matches an article page at /actualite/riz-gras", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    expect(router.matchRoutes("/actualite/riz-gras").at(-1)?.routeId).toBe("/actualite_/$slug");
  });
  it("matches the back-office at /admin and its sign-in page at /auth", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    expect(router.matchRoutes("/admin").at(-1)?.routeId).toBe("/_authenticated/admin/");
    expect(router.matchRoutes("/admin/equipe").at(-1)?.routeId).toBe("/_authenticated/admin/equipe");
    expect(router.matchRoutes("/auth").at(-1)?.routeId).toBe("/auth");
  });
  it("matches the Contact page at /contact", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    expect(router.matchRoutes("/contact").at(-1)?.routeId).toBe("/contact");
  });
  it("matches a page for / instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/");

    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });
});
