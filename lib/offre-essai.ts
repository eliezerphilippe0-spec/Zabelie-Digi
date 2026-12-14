import type { Lang } from "./i18n";

// Seule démonstration désignée par le porteur. Ne jamais déduire ce statut du
// prix, du nom du vendeur ou des mots du titre d'une autre offre.
export const SLUG_ESSAI = "formation-en-ia-4fcvl";
export function estOffreEssai(slug: string): boolean {
  return slug === SLUG_ESSAI;
}

export const libelleEssai: Record<Lang, string> = {
  fr: "Démonstration · achat indisponible",
  ht: "Demonstrasyon · ou pa ka achte l",
  en: "Demo · unavailable for purchase",
  es: "Demostración · compra no disponible",
};
