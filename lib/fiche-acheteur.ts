import { guideHref } from "./buying-guides";
import { t, type Lang } from "./i18n";
import { marketplaceCopy } from "./marketplace-copy";
import type { ProductCommitment } from "./product-commitments";
import { isService, pickByKind, type ProductKind } from "./product-kind";

export const reperesFiche = {
  fr: {
    voir: "Voir les conditions de l’offre",
    compte: "Connectez-vous pour garder vos favoris et suivre les prix.",
    service: "Avant de réserver, demandez le détail du travail, sa durée, le format et le créneau.",
    zones: "Frais et délais par zone", estimation: "Budget estimé, remise comprise", incomplet: "À préciser avec le vendeur",
  },
  ht: {
    voir: "Gade kondisyon òf la",
    compte: "Konekte pou w ka sere sa w renmen yo epi suiv pri yo.",
    service: "Anvan w rezève, mande kisa travay la gen ladan l, konbyen tan l ap pran, kijan ak kilè l ap fèt.",
    zones: "Frè ak delè pa zòn", estimation: "Bidjè estime ak frè remiz la", incomplet: "Mande vandè a detay",
  },
  en: {
    voir: "View offer terms",
    compte: "Sign in to save favourites and track prices.",
    service: "Before booking, check what’s included, how long it takes, the format and the time slot.",
    zones: "Fees and timing by area", estimation: "Estimated cost including handover", incomplet: "Check with the seller",
  },
  es: {
    voir: "Ver condiciones de la oferta",
    compte: "Inicia sesión para guardar favoritos y seguir precios.",
    service: "Antes de reservar, pregunta qué incluye el servicio, cuánto dura, en qué formato se presta y en qué horario.",
    zones: "Gastos y plazos por zona", estimation: "Coste estimado con entrega", incomplet: "Consultar al vendedor",
  },
} satisfies Record<Lang, Record<string, string>>;

/** Estimation côté serveur. Aucune somme affichée en l’absence d’un prix
 * unique, de frais confirmés, ou si la remise dans cette zone est suspendue. */
export function budgetRemise(prix: number | null, frais: number | null, pause: string | null): number | null {
  if (pause || prix == null || frais == null || prix < 0 || frais < 0
      || !Number.isSafeInteger(prix) || !Number.isSafeInteger(frais)) return null;
  return Number.isSafeInteger(prix + frais) ? prix + frais : null;
}

/** Présentation seule. Le prestataire peut travailler à distance ou sur place.
 * Ni son délai ni la confirmation du paiement ne réservent un créneau. */
export function presentationFiche(
  lang: Lang, kind: ProductKind, engagement: ProductCommitment | undefined, paiementFerme: boolean,
) {
  // Le dictionnaire est partagé entre fiches et panier. Chaque fiche ajuste sa copie.
  const labels = { ...marketplaceCopy(lang) };
  const objet = pickByKind(kind, { file: false, service: false, physical: true });
  const guide = pickByKind<{ href: string; title: string } | null>(kind, {
    physical: { href: guideHref(lang, "acheter-pour-un-proche"), title: t(lang, "guides.diaspora.title") },
    file: { href: guideHref(lang, "produits-numeriques"), title: t(lang, "guides.digital.title") },
    service: null,
  });
  if (isService(kind)) {
    labels.delivery = t(lang, "product.service.details");
    labels.days = t(lang, "product.service.days");
    labels.fees = t(lang, "product.service.fees");
    labels.pickup = t(lang, "product.service.location");
    labels.missing = labels.missingRest = t(lang, "product.service.prepare");
    labels.ask = t(lang, "product.service.ask");
  }
  return {
    labels,
    guide,
    mentionFrais: Boolean(objet && engagement?.fees !== "included"),
    afficherMention: !paiementFerme && !isService(kind) && !engagement,
  };
}
