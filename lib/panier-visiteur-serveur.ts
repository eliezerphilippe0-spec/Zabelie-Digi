"use server";

import { CATALOGUE_PAGE_SIZE, getPublishedProductsPage, isSupabaseConfigured } from "@/lib/products";
import { referencesVisiteur, type OffreVisiteur } from "@/lib/panier-visiteur";
import { recapitulatifPanier } from "@/lib/panier-recapitulatif";
import { estOffreEssai } from "@/lib/offre-essai";

/** Lecture publique bornée. Les données du panier local ne font jamais foi. */
export async function offresDuPanierVisiteur(selection: unknown) {
  const productIds = referencesVisiteur(selection, isSupabaseConfigured());
  try {
    const lignes: (OffreVisiteur & { creatorId: string | null })[] = [];
    for (let index = 0; index < productIds.length; index += CATALOGUE_PAGE_SIZE) {
      const lot = productIds.slice(index, index + CATALOGUE_PAGE_SIZE);
      const { items } = await getPublishedProductsPage({ productIds: lot });
      for (const { id, title, slug, creator, creatorId, priceHTG } of items) {
        if (lot.includes(id) && !lignes.some(l => l.id === id)) lignes.push({ id, title, slug, creator, creatorId, priceHTG });
      }
    }
    return {
      offres: lignes.map(({ id, title, slug, creator, priceHTG }) => ({ id, title, slug, creator, priceHTG })),
      recap: recapitulatifPanier(lignes.filter(l => !estOffreEssai(l.slug))),
    };
  } catch {
    // Une indisponibilité du catalogue n'est pas un panier vide.
    return null;
  }
}
