import { purchaseIsConfirmed } from "./purchase-center";
import { isTrackedStockKind, isService, type ProductKind } from "./product-kind";
import type { ProductView } from "./products";
import type { PublicOffer } from "./product-offers";

type Historique = { status: string; product: { id: string; kind: ProductKind } | null };

/** L'historique peut contenir des offres archivées. Ne jamais reprendre le
 * prix passé, les détails du destinataire ou une ancienne variante. */
export function offresRachetables(achats: Historique[], courantes: ProductView[], acheteur: string) {
  const autorisees = new Map<string, ProductView>();
  for (const { status, product } of achats) {
    if (!product || !purchaseIsConfirmed(status)) continue;
    const offre = courantes.find(p => p.id === product.id && p.kind === product.kind);
    if (!offre || offre.creatorId === acheteur || !offre.slug) continue;
    if (isTrackedStockKind(offre.kind) || isService(offre.kind)) autorisees.set(offre.id, offre);
  }
  return autorisees;
}

export function complements(achats: Historique[], choix: PublicOffer[]) {
  const connus = new Set(achats.flatMap(o => o.product ? [o.product.id] : []));
  return choix.filter(o => o.offer_kind === "cross_sell" && !connus.has(o.target_product_id));
}
