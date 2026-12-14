"use server";

import { CATALOGUE_UNIVERSES } from "@/lib/catalogue-universes";
import { getPublishedProductsPage } from "@/lib/products";
import { productIdsInCategory } from "@/lib/taxonomy";
import { filtresDuLien, rechercheEnregistrable } from "@/lib/recherches-catalogue";

/** Une seule recherche consentie. Lecture des offres publiques sans consigner
 * de nouvelle demande et sans compter une suggestion comme un résultat. */
export async function derniereOffre(href: unknown): Promise<string | null> {
  if (!rechercheEnregistrable(href)) return null;
  const f = filtresDuLien(href);
  try {
    const productIds = f.sous ? await productIdsInCategory(f.sous) : undefined;
    if (productIds === null) return null;
    const { items } = await getPublishedProductsPage({
      q: f.q, category: f.cat, kind: f.univers && CATALOGUE_UNIVERSES[f.univers].kind,
      zoneId: f.zq || f.zk || f.zd, productIds,
      minPrice: f.minPrice, maxPrice: f.maxPrice,
    });
    return items[0]?.id ?? "";
  } catch {
    return null;
  }
}
