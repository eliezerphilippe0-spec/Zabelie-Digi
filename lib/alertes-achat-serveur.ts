"use server";

import { createClient } from "@/lib/supabase/server";
import { getPublishedProductsPage, isSupabaseConfigured } from "@/lib/products";
import { COLLECTIONS, UUID_RE } from "@/lib/collections";
import { espaceAlertes } from "@/lib/alertes-achat-compte";
import { ficheNouvelle, prixValide, selectionValide, type BilanAlertes, type OffreAlerte } from "@/lib/alertes-achat";

type Client = Awaited<ReturnType<typeof createClient>>;

async function lirePrix(ids: string[], compte: string) {
  if (!ids.length) return [];
  // Le même prix catalogue HTG que la recherche, hors coupon et offre flash.
  const { items } = await getPublishedProductsPage({ productIds: ids });
  return items.filter(p => ids.includes(p.id) && p.creatorId !== compte && prixValide(p.priceHTG))
    .map(p => ({ id: p.id, titre: p.title, slug: p.slug, boutique: p.creator, prix: p.priceHTG }));
}

async function lireNouveautes(client: Client, compte: string, depuis: number, maintenant: number) {
  const suivis = await client.from(COLLECTIONS.shops.table).select("seller_id,created_at")
    .eq("user_id", compte).order("created_at", { ascending: false }).order("seller_id").limit(40);
  if (suivis.error || !suivis.data) throw new Error();
  const boutiques = new Map<string, string>();
  for (const s of suivis.data) {
    if (UUID_RE.test(s.seller_id) && s.seller_id !== compte) boutiques.set(s.seller_id, s.created_at);
  }
  if (!boutiques.size) return [];

  const { data, error } = await client.from("products")
    .select("id,title,slug,price_htg,seller_id,created_at,seller:profiles!products_seller_id_fkey(display_name)")
    .eq("status", "published").eq("in_stock", true).in("seller_id", [...boutiques.keys()])
    .gt("created_at", new Date(depuis).toISOString()).lte("created_at", new Date(maintenant).toISOString())
    .order("created_at", { ascending: false }).order("id").limit(60);
  if (error || !data) throw new Error();

  const lignes = new Map<string, OffreAlerte>();
  for (const p of data) {
    if (!ficheNouvelle(p.created_at, boutiques.get(p.seller_id), depuis, maintenant) ||
      !prixValide(p.price_htg) || !UUID_RE.test(p.id)) continue;
    const boutique = (Array.isArray(p.seller) ? p.seller[0] : p.seller)?.display_name ?? "";
    lignes.set(p.id, { id: p.id, titre: p.title, slug: p.slug, boutique, prix: p.price_htg });
    if (lignes.size === 12) break;
  }
  return [...lignes.values()];
}

/** Lecture seule, à l'activation ou à la consultation du centre. Aucune
 * liste de boutiques, référence de prix ou identité ne fait foi côté client. */
export async function consulterAlertes(
  portee: string, ids: string[], depuis: number | null,
): Promise<BilanAlertes | null> {
  const a = Date.now();
  if (!isSupabaseConfigured() || !selectionValide(ids) ||
      (depuis !== null && (!Number.isSafeInteger(depuis) || depuis <= 0 || depuis > a))) return null;
  try {
    const client = await createClient();
    const { data: { user }, error } = await client.auth.getUser();
    if (error || !user || espaceAlertes(user.id).portee !== portee) return null;
    const [offres, nouveautes] = await Promise.all([
      lirePrix(ids, user.id),
      depuis === null ? [] : lireNouveautes(client, user.id, depuis, a),
    ]);
    return { offres, nouveautes, a };
  } catch {
    // Une panne ou un changement de compte ne vaut pas « aucune baisse ».
    return null;
  }
}
