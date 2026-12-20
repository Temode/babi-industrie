import { describe, expect, it } from "vitest";
import { articlesDe, carteDe, choisirALire, composerJournal, erreursDe, formaterDate, formulaireVide, ligneDe, moisAnnee, pageDe, slugDe, type Article, type Ligne, type LigneCarte } from "@/lib/articles";

const carte = (slug: string, rubrique: string, date: string, plus: Partial<LigneCarte> = {}): Article =>
  carteDe({ slug, titre: slug, titre_rouge: "", rubrique, date_parution: date, duree: "3 min", image_url: "/p.webp", image_alt: "Photo", cadrage: "", a_page: false, a_la_une: false, recette_semaine: false, chapo: "", ...plus });

// Du plus récent au plus ancien, comme le journal les reçoit.
const journal = [
  carte("nouveau-site", "Entreprise", "2026-12-19", { a_la_une: true, a_page: true }),
  carte("riz-gras", "Recettes", "2026-12-18", { recette_semaine: true, a_page: true }),
  carte("sauce-arachide", "Recettes", "2026-12-16"),
  carte("b-pact", "Engagements", "2026-12-12"),
  carte("poisson-braise", "Recettes", "2026-12-09"),
  carte("sauce-express", "Recettes", "2026-12-06"),
  carte("conserver", "Conseils", "2026-12-04"),
];

const ligne = (plus: Partial<Ligne>): Ligne => ({
  id: "1", slug: "a", rubrique: "Entreprise", titre: "Babi-Industrie lance", titre_rouge: "son nouveau site.", date_parution: "2026-12-19", duree: "3 min de lecture",
  image_url: "/p.webp", image_alt: "Photo", cadrage: "", legende: "", chapo: "", auteur: "", lieu: "", corps: [], personnes: "", difficulte: "", ingredients: [],
  titre_etapes: "", titre_etapes_rouge: "", etapes: [], astuce: "", statut: "publie", a_la_une: false, recette_semaine: false, a_page: false, created_at: "", updated_at: "", ...plus,
});

describe("Dates du journal", () => {
  it("affiche la date comme sur la maquette", () => {
    expect(formaterDate("2026-12-19")).toBe("19 déc. 2026");
    expect(formaterDate("2026-12-01")).toBe("1 déc. 2026");
    expect(moisAnnee("2026-12-19")).toBe("Décembre 2026");
  });
});

describe("Filtres du journal", () => {
  it("n’affiche que les articles de la rubrique choisie", () => {
    expect(articlesDe("Recettes", journal).map(a => a.id)).toEqual(["riz-gras", "sauce-arachide", "poisson-braise", "sauce-express"]);
  });
  it("affiche tous les articles avec « Tout »", () => {
    expect(articlesDe("Tout", journal)).toHaveLength(journal.length);
  });
});

describe("Mise en avant", () => {
  it("place l’article « À la une » en tête et sort la recette de la semaine de la liste", () => {
    const { une, suite, recette } = composerJournal(journal);
    expect(une?.id).toBe("nouveau-site");
    expect(recette?.id).toBe("riz-gras");
    expect(suite.map(a => a.id)).toEqual(["sauce-arachide", "b-pact", "poisson-braise", "sauce-express", "conserver"]);
  });
  it("met le plus récent à la une quand aucun article n’est choisi", () => {
    const sans = journal.map(a => ({ ...a, aLaUne: false, recetteSemaine: false }));
    expect(composerJournal(sans).une?.id).toBe("nouveau-site");
    expect(composerJournal(sans).recette).toBeUndefined();
  });
});

describe("« À lire aussi »", () => {
  it("propose les trois plus récents de la même rubrique, sans l’article consulté", () => {
    expect(choisirALire(journal, "riz-gras", "Recettes").map(a => a.id)).toEqual(["sauce-arachide", "poisson-braise", "sauce-express"]);
  });
  it("complète avec les autres rubriques s’il en manque", () => {
    expect(choisirALire(journal, "conserver", "Conseils").map(a => a.id)).toEqual(["nouveau-site", "riz-gras", "sauce-arachide"]);
    expect(choisirALire(journal, "b-pact", "Engagements")).toHaveLength(3);
  });
});

describe("Pages d’articles", () => {
  it("n’existent pas tant que le texte n’est pas saisi", () => {
    expect(pageDe(ligne({}))).toBeUndefined();
    expect(pageDe(ligne({ rubrique: "Recettes" }))).toBeUndefined();
  });
  it("utilisent le gabarit recette pour la rubrique Recettes et le gabarit article pour les autres", () => {
    expect(pageDe(ligne({ corps: [{ type: "p", texte: "Bonjour" }] }))?.gabarit).toBe("article");
    expect(pageDe(ligne({ rubrique: "Recettes", etapes: [{ titre: "Servir", texte: "Servez." }] }))?.gabarit).toBe("recette");
  });
  it("gardent les liens vers une page du site ou un autre article, et écartent toute autre destination", () => {
    const liens = (vers: string) => pageDe(ligne({ corps: [{ type: "liens", liens: [{ libelle: "Lien", vers }] }] }));
    expect(liens("/qualite")?.gabarit).toBe("article");
    expect(liens("/actualite/riz-gras")?.gabarit).toBe("article");
    expect(liens("https://exemple.test")).toBeUndefined();
    expect(liens("/admin")).toBeUndefined();
  });
  it("réunissent le début du titre et sa fin en rouge sur la carte", () => {
    expect(carteDe(ligne({})).titre).toBe("Babi-Industrie lance son nouveau site.");
  });
});

describe("Formulaire du back-office", () => {
  it("n’exige que le titre pour un brouillon", () => {
    const f = formulaireVide("2026-12-20");
    expect(erreursDe(f, "brouillon")).toEqual(["Le début du titre est obligatoire."]);
    expect(erreursDe({ ...f, titre: "Un titre" }, "brouillon")).toEqual([]);
  });
  it("exige durée, photo et description de la photo pour publier", () => {
    const f = { ...formulaireVide("2026-12-20"), titre: "Un titre" };
    expect(erreursDe(f, "publie")).toHaveLength(3);
    expect(erreursDe({ ...f, duree: "3 min", image: "/p.webp", alt: "Photo" }, "publie")).toEqual([]);
  });
  it("accepte une fin de titre vide", () => {
    const f = { ...formulaireVide("2026-12-20"), titre: "Un titre" };
    expect(ligneDe(f, "brouillon").titre_rouge).toBe("");
  });
  it("retire les lignes vides et ne garde que le contenu du gabarit de la rubrique", () => {
    const f = { ...formulaireVide("2026-12-20"), titre: "Un titre", corps: [{ type: "p" as const, texte: " " }, { type: "p" as const, texte: "Texte" }], etapes: [{ titre: "Servir", texte: "" }] };
    expect(ligneDe(f, "brouillon").corps).toEqual([{ type: "p", texte: "Texte" }]);
    expect(ligneDe(f, "brouillon").etapes).toEqual([]);
    expect(ligneDe({ ...f, rubrique: "Recettes" }, "brouillon").corps).toEqual([]);
  });
  it("met une espace insécable avant « : », « ? » et « ! » dans les textes enregistrés", () => {
    const f = { ...formulaireVide("2026-12-20"), titre: "Double concentré : comment bien le doser ?", corps: [{ type: "p" as const, texte: "Quelle recette !" }] };
    expect(ligneDe(f, "brouillon").titre).toBe("Double concentré\u00a0: comment bien le doser\u00a0?");
    expect(ligneDe(f, "brouillon").corps).toEqual([{ type: "p", texte: "Quelle recette\u00a0!" }]);
  });
  it("tire l’adresse de l’article de son titre", () => {
    expect(slugDe("Sauce arachide\u00a0: la recette de tous les jours")).toBe("sauce-arachide-la-recette-de-tous-les-jours");
    expect(slugDe("Bœuf à l’étouffée !")).toBe("boeuf-a-l-etouffee");
  });
});
