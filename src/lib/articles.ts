import { z } from "zod";
import type { Database } from "@/integrations/supabase/types";

/* Journal Babi : types et règles partagés par le site public et le back-office. */
export const rubriques = ["Entreprise", "Recettes", "Conseils", "Engagements", "Recrutement"] as const;
export type Rubrique = (typeof rubriques)[number];
export function rubriqueDe(valeur: string): Rubrique {
  return rubriques.find(r => r === valeur) ?? "Entreprise";
}

/** Pages du site vers lesquelles un article peut renvoyer. */
export const destinations = ["/fabrication", "/qualite", "/nos-produits", "/a-propos", "/contact"] as const;
export type Destination = (typeof destinations)[number];
export const nomsDestinations: Record<Destination, string> = {
  "/fabrication": "Fabrication", "/qualite": "Qualité", "/nos-produits": "Nos produits", "/a-propos": "À propos", "/contact": "Contact",
};

/** Adresse de l’article visé par un lien « /actualite/<adresse> » ; `undefined` pour toute autre destination. */
export function slugDuLien(vers: string): string | undefined {
  return /^\/actualite\/([a-z0-9]+(?:-[a-z0-9]+)*)$/.exec(vers)?.[1];
}
/** Page du site visée par un lien ; `undefined` pour toute autre destination. */
export function pageDuLien(vers: string): Destination | undefined {
  return destinations.find(d => d === vers);
}
/* Un lien mène à une page du site ou à la page d’un article, jamais ailleurs. */
const versSchema = z.string().refine(v => pageDuLien(v) !== undefined || slugDuLien(v) !== undefined);

const blocSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("p"), texte: z.string() }),
  z.object({ type: z.literal("intertitre"), texte: z.string() }),
  z.object({ type: z.literal("citation"), texte: z.string(), auteur: z.string() }),
  z.object({ type: z.literal("liens"), liens: z.array(z.object({ libelle: z.string(), vers: versSchema })) }),
]);
const ingredientSchema = z.object({ quantite: z.string(), nom: z.string() });
const etapeSchema = z.object({ titre: z.string(), texte: z.string() });
export type Bloc = z.infer<typeof blocSchema>;
export type Ingredient = z.infer<typeof ingredientSchema>;
export type Etape = z.infer<typeof etapeSchema>;

/* Listes enregistrées : on ignore un élément mal formé plutôt que de casser la page. */
function lire<T>(schema: z.ZodType<T>, valeur: unknown): T[] {
  if (!Array.isArray(valeur)) return [];
  return valeur.flatMap(v => { const r = schema.safeParse(v); return r.success ? [r.data] : []; });
}

export type Ligne = Database["public"]["Tables"]["articles"]["Row"];
export const COLONNES_CARTE = "slug,titre,titre_rouge,rubrique,date_parution,duree,image_url,image_alt,cadrage,a_page,a_la_une,recette_semaine,chapo" as const;
export type LigneCarte = Pick<Ligne, "slug" | "titre" | "titre_rouge" | "rubrique" | "date_parution" | "duree" | "image_url" | "image_alt" | "cadrage" | "a_page" | "a_la_une" | "recette_semaine" | "chapo">;

/** Carte d’un article, telle qu’affichée dans le journal. */
export type Article = {
  id: string;
  titre: string;
  rubrique: Rubrique;
  date: string;
  dateIso: string;
  duree: string;
  image: string;
  alt: string;
  /** Cadrage de la photo (object-position) ; vide = centré. */
  cadrage: string;
  chapo: string;
  /** Faux tant que le texte de l’article n’est pas saisi : la carte reste visible mais non cliquable. */
  aPage: boolean;
  aLaUne: boolean;
  recetteSemaine: boolean;
};

const mois = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
const moisLongs = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"];
function parties(iso: string): { a: number; m: number; j: number } | undefined {
  const r = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  if (!r) return undefined;
  const [a, m, j] = [Number(r[1]), Number(r[2]), Number(r[3])];
  return m >= 1 && m <= 12 && j >= 1 && j <= 31 ? { a, m, j } : undefined;
}
/** « 2026-12-19 » → « 19 déc. 2026 ». */
export function formaterDate(iso: string): string {
  const p = parties(iso);
  return p ? `${p.j} ${mois[p.m - 1] ?? ""} ${p.a}` : "";
}
/** « 2026-12-19 » → « Décembre 2026 ». */
export function moisAnnee(iso: string): string {
  const p = parties(iso);
  return p ? `${moisLongs[p.m - 1] ?? ""} ${p.a}` : "";
}

export function titreComplet(l: { titre: string; titre_rouge: string }): string {
  return [l.titre.trim(), l.titre_rouge.trim()].filter(Boolean).join(" ");
}

export function carteDe(l: LigneCarte): Article {
  return {
    id: l.slug, titre: titreComplet(l), rubrique: rubriqueDe(l.rubrique), date: formaterDate(l.date_parution), dateIso: l.date_parution,
    duree: l.duree, image: l.image_url, alt: l.image_alt, cadrage: l.cadrage, chapo: l.chapo,
    aPage: l.a_page === true, aLaUne: l.a_la_une, recetteSemaine: l.recette_semaine,
  };
}

/* PAGES — deux gabarits : « recette » (rubrique Recettes) et « article » (autres rubriques). */
type PageCommune = { id: string; titre: string; titreRouge: string; chapo: string };
export type PageArticle = PageCommune & { gabarit: "article"; legende: string; auteur: string; lieu: string; corps: Bloc[] };
export type PageRecette = PageCommune & {
  gabarit: "recette"; etiquette: string; personnes: string; difficulte: string; ingredients: Ingredient[];
  /** Titre de la préparation : début en marine, fin en rouge. */
  titreEtapes: [string, string]; etapes: Etape[]; astuce: string;
};
export type Page = PageArticle | PageRecette;

/** Page complète d’un article ; `undefined` tant que son texte n’est pas saisi. */
export function pageDe(l: Ligne): Page | undefined {
  const commun: PageCommune = { id: l.slug, titre: l.titre, titreRouge: l.titre_rouge, chapo: l.chapo };
  if (rubriqueDe(l.rubrique) === "Recettes") {
    const etapes = lire(etapeSchema, l.etapes);
    if (etapes.length === 0) return undefined;
    const titreEtapes: [string, string] = l.titre_etapes || l.titre_etapes_rouge ? [l.titre_etapes, l.titre_etapes_rouge] : ["La recette,", "étape par étape."];
    return {
      ...commun, gabarit: "recette", etiquette: l.recette_semaine ? "Recette de la semaine" : "Recette", personnes: l.personnes, difficulte: l.difficulte,
      ingredients: lire(ingredientSchema, l.ingredients), titreEtapes, etapes, astuce: l.astuce,
    };
  }
  const corps = lire(blocSchema, l.corps);
  if (corps.length === 0) return undefined;
  return { ...commun, gabarit: "article", legende: l.legende, auteur: l.auteur, lieu: l.lieu, corps };
}

/** Articles d’une rubrique ; « Tout » les renvoie tous. */
export function articlesDe(rubrique: Rubrique | "Tout", liste: Article[]): Article[] {
  return rubrique === "Tout" ? liste : liste.filter(a => a.rubrique === rubrique);
}

/** Répartition du journal, à partir des articles publiés du plus récent au plus ancien. */
export function composerJournal(cartes: Article[]): { une: Article | undefined; suite: Article[]; recette: Article | undefined } {
  const recette = cartes.find(a => a.recetteSemaine);
  const autres = cartes.filter(a => a !== recette);
  const une = autres.find(a => a.aLaUne) ?? autres[0];
  return { une, suite: autres.filter(a => a !== une), recette };
}

/** « À lire aussi » : les trois plus récents de la même rubrique, complétés par les autres rubriques, sans l’article consulté. */
export function choisirALire(cartes: Article[], id: string, rubrique: Rubrique): Article[] {
  const autres = cartes.filter(a => a.id !== id);
  return [...autres.filter(a => a.rubrique === rubrique), ...autres.filter(a => a.rubrique !== rubrique)].slice(0, 3);
}

/** Adresse d’un article à partir de son titre : « Sauce arachide : la recette » → « sauce-arachide-la-recette ». */
export function slugDe(titre: string): string {
  const s = titre.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/œ/g, "oe").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60).replace(/-+$/, "");
  return s || "article";
}

/* BACK-OFFICE — formulaire d’un article. */
export type Statut = Database["public"]["Enums"]["article_statut"];
export type Formulaire = {
  rubrique: Rubrique; titre: string; titreRouge: string; date: string; duree: string;
  image: string; alt: string; cadrage: string; legende: string; chapo: string; auteur: string; lieu: string; corps: Bloc[];
  personnes: string; difficulte: string; ingredients: Ingredient[]; titreEtapes: string; titreEtapesRouge: string; etapes: Etape[]; astuce: string;
};
export const AUTEUR_DEFAUT = "L’équipe Babi-Industrie";
export const LIEU_DEFAUT = "Conakry, République de Guinée";
export function formulaireVide(aujourdhui: string): Formulaire {
  return {
    rubrique: "Entreprise", titre: "", titreRouge: "", date: aujourdhui, duree: "", image: "", alt: "", cadrage: "", legende: "", chapo: "",
    auteur: AUTEUR_DEFAUT, lieu: LIEU_DEFAUT, corps: [], personnes: "", difficulte: "", ingredients: [], titreEtapes: "", titreEtapesRouge: "", etapes: [], astuce: "",
  };
}
export function formulaireDe(l: Ligne): Formulaire {
  return {
    rubrique: rubriqueDe(l.rubrique), titre: l.titre, titreRouge: l.titre_rouge, date: l.date_parution, duree: l.duree, image: l.image_url, alt: l.image_alt,
    cadrage: l.cadrage, legende: l.legende, chapo: l.chapo, auteur: l.auteur, lieu: l.lieu, corps: lire(blocSchema, l.corps),
    personnes: l.personnes, difficulte: l.difficulte, ingredients: lire(ingredientSchema, l.ingredients), titreEtapes: l.titre_etapes,
    titreEtapesRouge: l.titre_etapes_rouge, etapes: lire(etapeSchema, l.etapes), astuce: l.astuce,
  };
}

/** Ce qui manque pour enregistrer : un brouillon n’exige que le titre, une publication exige de quoi afficher la carte. */
export function erreursDe(f: Formulaire, statut: Statut): string[] {
  const e: string[] = [];
  if (!f.titre.trim()) e.push("Le début du titre est obligatoire.");
  if (statut === "publie") {
    if (!parties(f.date)) e.push("La date est obligatoire pour publier.");
    if (!f.duree.trim()) e.push("La durée est obligatoire pour publier.");
    if (!f.image) e.push("La photo est obligatoire pour publier.");
    if (!f.alt.trim()) e.push("La description de la photo est obligatoire pour publier.");
  }
  return e;
}

/** Typographie française : espace insécable avant « : », « ? » et « ! ». */
export function typo(texte: string): string {
  return texte.trim().replace(/ ([:?!])/g, "\u00a0$1");
}
function blocRempli(b: Bloc): boolean {
  return b.type === "liens" ? b.liens.length > 0 : b.texte.trim() !== "";
}
/** Valeurs à enregistrer : les lignes vides sont retirées, et seul le contenu du gabarit de la rubrique est gardé. */
export function ligneDe(f: Formulaire, statut: Statut) {
  const recette = f.rubrique === "Recettes";
  const corps = recette ? [] : f.corps.map((b): Bloc => b.type === "liens" ? { ...b, liens: b.liens.filter(l => l.libelle.trim()).map(l => ({ ...l, libelle: typo(l.libelle) })) }
    : b.type === "citation" ? { ...b, texte: typo(b.texte), auteur: typo(b.auteur) } : { ...b, texte: typo(b.texte) }).filter(blocRempli);
  return {
    rubrique: f.rubrique, titre: typo(f.titre), titre_rouge: typo(f.titreRouge), date_parution: f.date, duree: f.duree.trim(),
    image_url: f.image, image_alt: f.alt.trim(), cadrage: f.cadrage, legende: recette ? "" : typo(f.legende), chapo: typo(f.chapo),
    auteur: f.auteur.trim() || AUTEUR_DEFAUT, lieu: f.lieu.trim() || LIEU_DEFAUT, corps,
    personnes: recette ? f.personnes.trim() : "", difficulte: recette ? f.difficulte.trim() : "",
    ingredients: recette ? f.ingredients.filter(i => i.nom.trim() || i.quantite.trim()).map(i => ({ quantite: i.quantite.trim(), nom: typo(i.nom) })) : [],
    titre_etapes: recette ? typo(f.titreEtapes) : "", titre_etapes_rouge: recette ? typo(f.titreEtapesRouge) : "",
    etapes: recette ? f.etapes.filter(x => x.titre.trim() || x.texte.trim()).map(x => ({ titre: typo(x.titre), texte: typo(x.texte) })) : [], astuce: recette ? typo(f.astuce) : "",
    statut,
  };
}
