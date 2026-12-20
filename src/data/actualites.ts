import machine from "@/assets/babi-machine.webp.asset.json";
import arachide from "@/assets/babi-arachide.webp.asset.json";
import vigne from "@/assets/babi-vigne.webp.asset.json";
import poisson from "@/assets/babi-poisson.webp.asset.json";
import sauce from "@/assets/babi-sauce.webp.asset.json";
import ragout from "@/assets/babi-ragout.webp.asset.json";
import roma from "@/assets/babi-roma.webp.asset.json";
import ligne from "@/assets/babi-ligne.webp.asset.json";
import gouttes from "@/assets/babi-gouttes.webp.asset.json";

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
