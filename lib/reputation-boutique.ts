import { isDownloadable, isTrackedStockKind } from "@/lib/product-kind";
import { getProductReviews, type ReviewView } from "@/lib/reviews";
import { availabilityNeedsReview } from "@/lib/product-commitments";
import { getProductCommitments } from "@/lib/product-commitments-server";
import { delaiConstateVendeur } from "@/lib/delai-constate";
import type { ProductView } from "@/lib/products";

export type OffrePublique = Pick<ProductView, "id" | "slug" | "title" | "creatorId" | "kind" | "ratingCount">;
export type SourcesBoutique = {
  avis: typeof getProductReviews;
  engagements: typeof getProductCommitments;
  delai: typeof delaiConstateVendeur;
};

/** Le dénominateur est le nombre d'avis effectivement lus. La moyenne générale
 * reste celle du profil public, jamais une moyenne de cet extrait. */
export function bilanAvis(avis: ReviewView[]) {
  const notes = [0, 0, 0, 0, 0];
  const vus = new Set<string>();
  let reponses = 0;
  for (const { id, rating, reponse } of avis) {
    if (!id || vus.has(id) || !Number.isInteger(rating) || rating < 1 || rating > 5) continue;
    vus.add(id);
    notes[rating - 1]++;
    if (reponse?.texte.trim() && Number.isFinite(Date.parse(reponse.le))) reponses++;
  }
  return { total: vus.size, reponses, notes };
}

const sourcesPubliques: SourcesBoutique = {
  avis: getProductReviews,
  engagements: getProductCommitments,
  delai: delaiConstateVendeur,
};

/** L'appelant fournit la liste publique de la boutique. Trois lectures d'avis
 * au plus (20 par fiche via 0137), un lot d'engagements et la médiane 0165.
 * Aucune donnée personnelle ni texte libre d'avis ne passe au rendu boutique. */
export async function signauxBoutique(
  boutique: string, produits: OffrePublique[], sources = sourcesPubliques, maintenant = Date.now(),
) {
  const offres = [...new Map(produits.filter(p => p.creatorId === boutique).map(p => [p.id, p])).values()];
  const avecAvis = offres.filter(p => p.ratingCount > 0).slice(0, 3);
  const avecRemise = offres.filter(p => !isDownloadable(p.kind, p.id)).slice(0, 6);
  const objet = offres.find(p => isTrackedStockKind(p.kind, p.id));
  const [lots, engagements, delai] = await Promise.all([
    Promise.all(avecAvis.map(p => sources.avis(p.id).catch(() => []))),
    avecRemise.length ? sources.engagements(avecRemise.map(p => p.id)).catch(() => null) : null,
    objet ? sources.delai(objet.creatorId).catch(() => null) : null,
  ]);
  const liens = avecAvis.flatMap(({ slug, title }, i) => {
    const { total } = bilanAvis(lots[i]);
    return total ? [{ slug, title, total }] : [];
  });
  const disponibilites = avecRemise.flatMap(({ id, slug, title }) => {
    const saisie = engagements?.get(id);
    const le = saisie?.availability_confirmed_at;
    return saisie?.product_id === id && le && !availabilityNeedsReview(le, maintenant)
      ? [{ slug, title, le }] : [];
  }).sort((a, b) => Date.parse(b.le) - Date.parse(a.le)).slice(0, 3);
  return { bilan: bilanAvis(lots.flat()), liens, disponibilites, delai };
}

export type SignauxBoutique = Awaited<ReturnType<typeof signauxBoutique>>;
