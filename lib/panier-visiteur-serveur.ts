"use server";

import { CATALOGUE_PAGE_SIZE, getPublishedProductsPage, isSupabaseConfigured } from "@/lib/products";
import { referencesVisiteur, type OffreVisiteur } from "@/lib/panier-visiteur";

/** Lecture publique bornée. Les données du panier local ne font jamais foi. */
export async function offresDuPanierVisiteur(selection: unknown): Promise<OffreVisiteur[] | null> {
  const productIds = referencesVisiteur(selection, isSupabaseConfigured());
  if (!productIds.length) return [];
  try {
    const offres: OffreVisiteur[] = [];
    for (let index = 0; index < productIds.length; index += CATALOGUE_PAGE_SIZE) {
      const lot = productIds.slice(index, index + CATALOGUE_PAGE_SIZE);
      const { items } = await getPublishedProductsPage({ productIds: lot });
      for (const { id, title, slug, creator, priceHTG } of items) {
        if (lot.includes(id)) offres.push({ id, title, slug, creator, priceHTG });
      }
    }
    return offres;
  } catch {
    // Une indisponibilité du catalogue n'est pas un panier vide.
    return null;
  }
}
