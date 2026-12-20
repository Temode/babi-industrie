import machine from "@/assets/babi-machine.webp.asset.json";
import arachide from "@/assets/babi-arachide.webp.asset.json";
import vigne from "@/assets/babi-vigne.webp.asset.json";
import poisson from "@/assets/babi-poisson.webp.asset.json";
import sauce from "@/assets/babi-sauce.webp.asset.json";
import ragout from "@/assets/babi-ragout.webp.asset.json";
import roma from "@/assets/babi-roma.webp.asset.json";
import ligne from "@/assets/babi-ligne.webp.asset.json";
import gouttes from "@/assets/babi-gouttes.webp.asset.json";
import rizgras from "@/assets/babi-rizgras.webp.asset.json";

export const rubriques = ["Entreprise", "Recettes", "Conseils", "Engagements", "Recrutement"] as const;
export type Rubrique = (typeof rubriques)[number];

export type Article = {
  id: string;
  titre: string;
  rubrique: Rubrique;
  /** Date de parution, telle qu’affichée. */
  date: string;
  /** Temps de lecture ou de préparation, tel qu’affiché. */
  duree: string;
  image: string;
  alt: string;
  /** Cadrage de la photo (object-position) ; centré par défaut. */
  cadrage?: string;
};

// Du plus récent au plus ancien : le premier article est « à la une », les deux suivants à sa droite.
// Pour ajouter un article, l’insérer en tête de liste. Espaces insécables avant « : » et « ? ».
export const articles: Article[] = [
  { id: "nouveau-site", titre: "Babi-Industrie lance son nouveau site.", rubrique: "Entreprise", date: "19 déc. 2026", duree: "3 min de lecture", image: machine.url, alt: "Opérateur devant l’écran d’une ligne de conditionnement", cadrage: "center 35%" },
  { id: "sauce-arachide", titre: "Sauce arachide\u00a0: la recette de tous les jours", rubrique: "Recettes", date: "16 déc. 2026", duree: "35 min", image: arachide.url, alt: "Bol de sauce arachide" },
  { id: "b-pact", titre: "B! PACT\u00a0: notre engagement pour le bien-être de tous", rubrique: "Engagements", date: "12 déc. 2026", duree: "4 min", image: vigne.url, alt: "Tomates mûres sur la vigne" },
  { id: "poisson-braise", titre: "Poisson braisé et riz à la tomate", rubrique: "Recettes", date: "9 déc. 2026", duree: "50 min", image: poisson.url, alt: "Poisson braisé servi avec du riz à la tomate" },
  { id: "sauce-express", titre: "Une sauce tomate express en 15 minutes", rubrique: "Recettes", date: "6 déc. 2026", duree: "15 min", image: sauce.url, alt: "Sauce tomate remuée à la cuillère en bois" },
  { id: "conserver", titre: "Bien conserver le double concentré après ouverture", rubrique: "Conseils", date: "4 déc. 2026", duree: "3 min de lecture", image: ragout.url, alt: "Bol de ragoût à la tomate", cadrage: "center 60%" },
  { id: "doser", titre: "Double concentré\u00a0: comment bien le doser\u00a0?", rubrique: "Conseils", date: "1 déc. 2026", duree: "4 min de lecture", image: roma.url, alt: "Tomates fraîches", },
  { id: "postes-ouverts", titre: "Rejoignez nos équipes\u00a0: nos postes ouverts", rubrique: "Recrutement", date: "28 nov. 2026", duree: "2 min de lecture", image: ligne.url, alt: "Équipes sur la ligne de production Babi-Industrie" },
  { id: "controles", titre: "La qualité, lot après lot\u00a0: nos contrôles en usine", rubrique: "Entreprise", date: "20 nov. 2026", duree: "5 min de lecture", image: gouttes.url, alt: "Tomates perlées d’eau", cadrage: "center 40%" },
];

/** Articles d’une rubrique ; « Tout » les renvoie tous. */
export function articlesDe(rubrique: Rubrique | "Tout", liste: Article[] = articles): Article[] {
  return rubrique === "Tout" ? liste : liste.filter(a => a.rubrique === rubrique);
}

/** Recette de la semaine : mise en avant dans son bloc rouge, hors de la liste des cartes. */
export const recetteSemaine: Article = { id: "riz-gras", titre: "Riz gras au double concentré Babi", rubrique: "Recettes", date: "18 déc. 2026", duree: "1 h 15", image: rizgras.url, alt: "Riz gras garni de brochettes de viande" };

/* PAGES D’ARTICLES — deux gabarits : « recette » (rubrique Recettes) et « article » (autres rubriques). */
export type Bloc =
  | { type: "p"; texte: string }
  | { type: "intertitre"; texte: string }
  | { type: "citation"; texte: string; auteur: string }
  | { type: "liens"; liens: { libelle: string; vers: "/fabrication" | "/qualite" }[] };

type PageCommune = {
  id: string;
  /** Titre affiché en grand ; `titreRouge` est la fin du titre, en rouge sur le gabarit « article ». */
  titre: string;
  titreRouge?: string;
  chapo: string;
  /** Identifiants des trois cartes « À lire aussi ». */
  aLire: string[];
};
export type PageArticle = PageCommune & { gabarit: "article"; legende: string; auteur: string; lieu: string; corps: Bloc[] };
export type PageRecette = PageCommune & {
  gabarit: "recette";
  etiquette: string;
  personnes: string;
  difficulte: string;
  ingredients: { quantite: string; nom: string }[];
  /** Titre de la préparation : début en marine, fin en rouge. */
  titreEtapes: [string, string];
  etapes: { titre: string; texte: string }[];
  astuce: string;
};
export type Page = PageArticle | PageRecette;

// Espaces insécables avant « : » et « ? ».
export const pages: Page[] = [
  {
    id: "riz-gras", gabarit: "recette", titre: "Riz gras au double concentré Babi.", etiquette: "Recette de la semaine",
    chapo: "Le grand classique des repas de fête et du dimanche, bien rouge et parfumé, prêt en un peu plus d’une heure.",
    personnes: "6 personnes", difficulte: "Facile",
    ingredients: [
      { quantite: "500 g", nom: "de riz parfumé" }, { quantite: "500 g", nom: "de viande de bœuf" }, { quantite: "2 sachets", nom: "de double concentré Babi" },
      { quantite: "3", nom: "tomates fraîches" }, { quantite: "2", nom: "oignons" }, { quantite: "10 cl", nom: "d’huile" }, { quantite: "2", nom: "carottes" },
      { quantite: "¼", nom: "de chou" }, { quantite: "2 gousses", nom: "d’ail" }, { quantite: "1", nom: "piment, sel et poivre" },
    ],
    titreEtapes: ["Cinq étapes,", "un plat de fête."],
    etapes: [
      { titre: "Préparer la viande", texte: "Coupez la viande en morceaux, salez-la et faites-la dorer 10 minutes dans l’huile chaude. Réservez-la." },
      { titre: "Faire la base de sauce", texte: "Dans la même marmite, faites revenir les oignons émincés et l’ail. Ajoutez les tomates fraîches coupées, puis les 2 sachets de double concentré Babi. Laissez cuire 10 minutes en remuant, jusqu’à ce que l’huile remonte." },
      { titre: "Ajouter les légumes", texte: "Remettez la viande, ajoutez les carottes et le chou en morceaux, le piment, puis 1,2 litre d’eau. Laissez mijoter 20 minutes." },
      { titre: "Cuire le riz", texte: "Retirez les légumes, versez le riz lavé dans la sauce, couvrez et laissez cuire à feu doux 25 minutes, sans remuer." },
      { titre: "Servir", texte: "Servez le riz bien rouge avec la viande et les légumes par-dessus." },
    ],
    astuce: "Faites bien revenir le concentré dans l’huile avant d’ajouter l’eau\u00a0: sa couleur fonce et son goût se développe.",
    aLire: ["sauce-arachide", "poisson-braise", "sauce-express"],
  },
  {
    id: "nouveau-site", gabarit: "article", titre: "Babi-Industrie lance", titreRouge: "son nouveau site.",
    chapo: "Nos produits, notre fabrication et nos engagements qualité sont désormais réunis en un seul endroit, pour nos clients, nos partenaires et nos futurs collaborateurs.",
    legende: "Sur la ligne de conditionnement des sachets de double concentré Babi.",
    auteur: "L’équipe Babi-Industrie", lieu: "Conakry, République de Guinée",
    corps: [
      { type: "p", texte: "Depuis nos débuts, nous avons une conviction\u00a0: un bon produit se juge aussi à la confiance qu’il inspire. Ce nouveau site est né de cette idée. Il montre, simplement et sans détour, ce que nous faisons chaque jour dans notre usine." },
      { type: "p", texte: "Vous y trouverez nos produits et leurs formats, les étapes de notre fabrication, les contrôles que nous menons sur chaque lot, et nos engagements B! PACT pour le bien-être de tous." },
      { type: "intertitre", texte: "Un site pensé pour chacun." },
      { type: "p", texte: "Commerçants, grossistes et restaurateurs peuvent désormais nous écrire directement pour une commande ou un partenariat. Les familles y trouveront chaque semaine une recette au double concentré Babi. Et ceux qui veulent nous rejoindre peuvent présenter leur candidature depuis la page Contact." },
      { type: "citation", texte: "Nous voulons que chacun puisse voir comment nous travaillons, du champ à la table.", auteur: "L’équipe Babi-Industrie" },
      { type: "intertitre", texte: "Ce qui vous attend." },
      { type: "p", texte: "Le journal Babi sera notre rendez-vous régulier\u00a0: nouvelles de l’entreprise, recettes, conseils de conservation et coulisses de l’usine. Pour commencer, deux pages à découvrir\u00a0:" },
      { type: "liens", liens: [{ libelle: "Notre fabrication", vers: "/fabrication" }, { libelle: "Qualité et certification", vers: "/qualite" }] },
    ],
    aLire: ["riz-gras", "controles", "postes-ouverts"],
  },
];

/** Carte d’un article (liste du journal ou recette de la semaine). */
export function carteDe(id: string): Article | undefined {
  return id === recetteSemaine.id ? recetteSemaine : articles.find(a => a.id === id);
}
/** Page complète d’un article ; `undefined` tant que son contenu n’existe pas. */
export function pageDe(id: string): Page | undefined {
  return pages.find(p => p.id === id);
}
