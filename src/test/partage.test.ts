import { describe, expect, it } from "vitest";
import { liensDePartage } from "@/lib/partage";

describe("Boutons de partage", () => {
  const liens = liensDePartage("https://exemple.test/actualite/riz-gras?a=1", "Riz gras & Babi");
  it("ouvre le partage Facebook avec l’adresse de l’article", () => {
    expect(liens.facebook).toBe("https://www.facebook.com/sharer/sharer.php?u=https%3A%2F%2Fexemple.test%2Factualite%2Friz-gras%3Fa%3D1");
  });
  it("ouvre WhatsApp avec le titre suivi de l’adresse", () => {
    expect(new URL(liens.whatsapp).searchParams.get("text")).toBe("Riz gras & Babi https://exemple.test/actualite/riz-gras?a=1");
  });
  it("ouvre le partage LinkedIn avec l’adresse de l’article", () => {
    expect(new URL(liens.linkedin).searchParams.get("url")).toBe("https://exemple.test/actualite/riz-gras?a=1");
  });
});
