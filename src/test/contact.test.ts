import { describe, expect, it } from "vitest";
import { erreursDe } from "@/lib/contact";

const ok = { sujet: "Une commande", nom: "Aïssatou Bah", entreprise: "", telephone: "+224 620 00 00 00", email: "a.bah@exemple.com", message: "Bonjour" };

describe("Formulaire de contact", () => {
  it("accepte une demande complète sans entreprise", () => {
    expect(erreursDe(ok)).toEqual({});
  });
  it("exige le nom, le téléphone, l’e-mail et le message", () => {
    expect(Object.keys(erreursDe({ ...ok, nom: " ", telephone: "", email: "", message: "" })).sort()).toEqual(["email", "message", "nom", "telephone"]);
  });
  it("refuse un téléphone qui ne commence pas par +224", () => {
    expect(erreursDe({ ...ok, telephone: "620 00 00 00" }).telephone).toBe("Le numéro doit commencer par +224.");
    expect(erreursDe({ ...ok, telephone: "+33 6 20 00 00 00" }).telephone).toBe("Le numéro doit commencer par +224.");
  });
  it("refuse un téléphone réduit à l’indicatif", () => {
    expect(erreursDe({ ...ok, telephone: "+224" }).telephone).toBeDefined();
  });
  it("refuse une adresse e-mail invalide", () => {
    expect(erreursDe({ ...ok, email: "a.bah@" }).email).toBe("Adresse e-mail invalide.");
  });
});
