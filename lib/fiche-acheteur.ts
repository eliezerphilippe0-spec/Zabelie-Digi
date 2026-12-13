import { guideHref } from "./buying-guides";
import { t, type Lang } from "./i18n";
import { marketplaceCopy } from "./marketplace-copy";
import type { ProductCommitment } from "./product-commitments";
import { isService, pickByKind, type ProductKind } from "./product-kind";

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
