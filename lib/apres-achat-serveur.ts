import "server-only";
import { getPublishedProductsPage } from "@/lib/products";
import { publicOffers } from "@/lib/product-offers-server";
import { purchaseIsConfirmed } from "@/lib/purchase-center";
import { complements, offresRachetables } from "@/lib/apres-achat";
import type { ProductKind } from "@/lib/product-kind";

export async function apresAchat(
  achats: { status: string; product: { id: string; kind: ProductKind } | null }[], acheteur: string,
) {
  const ids = [...new Set(achats.flatMap(o => o.product?.id && purchaseIsConfirmed(o.status) ? [o.product.id] : []))];
  if (!ids.length) return null;
  try {
    // Une page de 20 achats tient dans la fenêtre de 24 offres. Ne pas proposer
    // d’article de remplacement quand le produit a été retiré ou est épuisé.
    const { items } = await getPublishedProductsPage({ productIds: ids });
    const disponibles = items.filter(p => ids.includes(p.id) && p.creatorId !== acheteur);
    const source = ids.find(id => disponibles.some(p => p.id === id));
    return {
      racheter: offresRachetables(achats, disponibles, acheteur),
      associes: source ? complements(achats, await publicOffers(source, acheteur)) : [],
    };
  } catch {
    // L’historique, les preuves et les téléchargements restent accessibles.
    return null;
  }
}
