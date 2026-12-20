import { z } from "zod";

export const sujets = ["Une commande", "La distribution", "Un produit", "Le recrutement", "Autre"] as const;
export type Sujet = (typeof sujets)[number];

/** Chiffres du numéro après l’indicatif +224, sans espaces. */
const apresIndicatif = (v: string) => v.replace(/[\s.-]/g, "").replace(/^\+224/, "");

/** Règles du formulaire de contact : nom, téléphone (+224), e-mail et message obligatoires ; entreprise facultative. */
export const demandeSchema = z.object({
  sujet: z.enum(sujets),
  nom: z.string().trim().min(1, "Indiquez votre nom et votre prénom.").max(100, "100 caractères au maximum."),
  entreprise: z.string().trim().max(120, "120 caractères au maximum."),
  telephone: z.string().trim()
    .min(1, "Indiquez votre numéro de téléphone.")
    .max(30, "Numéro trop long.")
    .refine(v => v.replace(/\s/g, "").startsWith("+224"), "Le numéro doit commencer par +224.")
    .refine(v => /^\d{8,9}$/.test(apresIndicatif(v)), "Indiquez le numéro complet après +224."),
  email: z.string().trim().min(1, "Indiquez votre adresse e-mail.").max(255, "255 caractères au maximum.").pipe(z.email("Adresse e-mail invalide.")),
  message: z.string().trim().min(1, "Écrivez votre message.").max(2000, "2 000 caractères au maximum."),
});
export type Demande = z.infer<typeof demandeSchema>;
export type Champ = keyof Demande;

/** Premier message d’erreur de chaque champ invalide. */
export function erreursDe(valeurs: unknown): Partial<Record<Champ, string>> {
  const r = demandeSchema.safeParse(valeurs);
  if (r.success) return {};
  const out: Partial<Record<Champ, string>> = {};
  for (const i of r.error.issues) {
    const k = i.path[0] as Champ | undefined;
    if (k && !out[k]) out[k] = i.message;
  }
  return out;
}
