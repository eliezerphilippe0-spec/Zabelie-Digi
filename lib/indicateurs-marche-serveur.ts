import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { bilanAcheteurs, conversion, tendances, type AchatObserve, type CommandeMesuree } from "./indicateurs-marche";
import type { ProductView } from "./products";
import { LIMITE_VENTES_LUES, STATUTS_VENTE_REELLE } from "./vendeur-clients";

/** Réservé au tableau des opérations, après le contrôle administrateur. */
export async function mesuresAchats(admin: ReturnType<typeof createAdminClient>, fin = Date.now()) {
  try {
    const { data, count, error } = await admin.from("orders")
      .select("buyer_id,product_id,group_id,amount_htg,status,zabelie_payment_is_live,created_at,products!orders_product_id_fkey!inner(seller_id,seller:profiles!products_seller_id_fkey!inner(is_test,suspended_at)),buyer:profiles!orders_buyer_id_fkey!inner(is_test,suspended_at),payments!payments_order_id_fkey(status),remise:zabelie_fulfillment(status,auto_received)", { count: "exact" })
      .eq("buyer.is_test", false).is("buyer.suspended_at", null)
      .eq("products.seller.is_test", false).is("products.seller.suspended_at", null)
      .eq("payments.status", "confirmed").eq("zabelie_payment_is_live", true).gt("amount_htg", 0)
      .gte("created_at", new Date(fin - 60 * 86400000).toISOString()).lt("created_at", new Date(fin).toISOString())
      .limit(LIMITE_VENTES_LUES);
    if (error || !data || count !== data.length || data.some(r => Array.isArray(r.remise))) return null;
    return bilanAcheteurs(data as unknown as AchatObserve[], fin);
  } catch { return null; }
}

/** Lecture en serveur uniquement, bornée en volume et dans le temps.
 * Ne jamais publier un taux calculé sur une réponse tronquée. */
async function lire(cible: { vendeur: string } | { offres: string[] }, fin: number) {
  const jours = "vendeur" in cible ? 30 : 14;
  const base = createAdminClient().from("orders")
    .select("buyer_id,product_id,amount_htg,status,zabelie_payment_is_live,created_at,products!orders_product_id_fkey!inner(seller_id,title,seller:profiles!products_seller_id_fkey!inner(is_test,suspended_at)),buyer:profiles!orders_buyer_id_fkey!inner(is_test,suspended_at),payments!payments_order_id_fkey(status)", { count: "exact" })
    .eq("buyer.is_test", false).is("buyer.suspended_at", null)
    .eq("products.seller.is_test", false).is("products.seller.suspended_at", null)
    // La jointure reste facultative pour compter aussi les commandes en attente.
    .eq("payments.status", "confirmed")
    .eq("zabelie_payment_is_live", true).gt("amount_htg", 0)
    .gte("created_at", new Date(fin - jours * 86400000).toISOString()).lt("created_at", new Date(fin).toISOString());
  const requete = "vendeur" in cible ? base.eq("products.seller_id", cible.vendeur)
    : base.in("product_id", cible.offres).in("status", [...STATUTS_VENTE_REELLE]);
  const { data, error, count } = await requete.limit(LIMITE_VENTES_LUES);
  if (error || count === null || !data || count !== data.length) return null;
  return data as unknown as CommandeMesuree[];
}

export async function conversionBoutique(vendeur: string) {
  const fin = Date.now();
  try {
    const lignes = await lire({ vendeur }, fin);
    return lignes && conversion(lignes, vendeur, fin);
  } catch { return null; }
}

export async function tendancesCatalogue(produits: ProductView[]) {
  const offres = new Map<string, string>();
  for (const p of produits) if (p.creatorId) offres.set(p.id, p.creatorId);
  if (!offres.size) return [];
  const fin = Date.now();
  try {
    const lignes = await lire({ offres: [...offres.keys()] }, fin);
    if (!lignes) return [];
    const parId = new Map(produits.map(p => [p.id, p]));
    return tendances(lignes, offres, fin).flatMap(id => parId.get(id) ?? []);
  } catch { return []; }
}
