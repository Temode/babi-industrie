import { describe, expect, it } from "vitest";
import { articles, articlesDe, rubriques } from "@/data/actualites";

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
