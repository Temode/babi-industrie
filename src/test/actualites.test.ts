import { describe, expect, it } from "vitest";
import { articles, articlesDe, carteDe, pageDe, pages, rubriques } from "@/data/actualites";

describe("Filtres du journal", () => {
  it("n’affiche que les articles de la rubrique choisie", () => {
    const recettes = articlesDe("Recettes");
    expect(recettes.map(a => a.id)).toEqual(["sauce-arachide", "poisson-braise", "sauce-express"]);
    expect(recettes.every(a => a.rubrique === "Recettes")).toBe(true);
  });
  it("affiche tous les articles avec « Tout »", () => {
    expect(articlesDe("Tout")).toHaveLength(articles.length);
  });
  it("a au moins un article par rubrique", () => {
    for (const r of rubriques) expect(articlesDe(r).length).toBeGreaterThan(0);
  });
});

describe("Pages d’articles", () => {
  it("n’existent que pour le riz gras et le nouveau site", () => {
    expect(pages.map(p => p.id)).toEqual(["riz-gras", "nouveau-site"]);
    expect(pageDe("sauce-arachide")).toBeUndefined();
  });
  it("utilisent le gabarit recette pour la rubrique Recettes et le gabarit article pour les autres", () => {
    for (const p of pages) expect(p.gabarit).toBe(carteDe(p.id)?.rubrique === "Recettes" ? "recette" : "article");
  });
  it("proposent trois cartes « À lire aussi » existantes, sans l’article lui-même", () => {
    for (const p of pages) {
      expect(p.aLire).toHaveLength(3);
      expect(p.aLire).not.toContain(p.id);
      for (const id of p.aLire) expect(carteDe(id)).toBeDefined();
    }
  });
  it("laisse la recette de la semaine hors de la liste des cartes du journal", () => {
    expect(articles.some(a => a.id === "riz-gras")).toBe(false);
  });
});
