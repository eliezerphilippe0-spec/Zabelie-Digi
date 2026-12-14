import { isDownloadable, isTrackedStockKind } from "@/lib/product-kind";
import { getProductReviews, type ReviewView } from "@/lib/reviews";
import { revisionOffre } from "@/lib/qualite-offre";
import { estOffreEssai } from "@/lib/offre-essai";
import { getProductCommitments } from "@/lib/product-commitments-server";
import { delaiConstateVendeur } from "@/lib/delai-constate";
import type { ProductView } from "@/lib/products";

export type OffrePublique = Pick<ProductView, "id" | "slug" | "title" | "creatorId" | "kind" | "ratingCount">;
export type SourcesBoutique = {
  avis: typeof getProductReviews;
  engagements: typeof getProductCommitments;
  delai: typeof delaiConstateVendeur;
};

/** Uniquement les réponses publiques aux avis vérifiés. La messagerie reste privée. */
export function reponsesRecentes(avis: ReviewView[], fin: number) {
  const delais = new Map<string, number>();
  for (const a of avis) {
    const debut = Date.parse(a.createdAt);
    const retour = Date.parse(a.reponse?.le ?? "");
    if (!a.id || !a.reponse?.texte.trim() || !Number.isInteger(a.rating) || a.rating < 1 || a.rating > 5) continue;
    if (debut >= fin - 90 * 86400000 && retour >= debut && retour <= fin) delais.set(a.id, retour - debut);
  }
  const n = delais.size;
  if (n < 5) return null;
  const d = [...delais.values()].sort((a, b) => a - b);
  const mediane = (d[Math.floor(n / 2)] + d[Math.floor((n - 1) / 2)]) / 2;
  return { n, heures: Math.ceil(mediane / 3600000) };
}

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
  const offres = [...new Map(produits.filter(p => p.creatorId === boutique && !estOffreEssai(p.slug)).map(p => [p.id, p])).values()];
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
    if (saisie?.product_id !== id || !le || revisionOffre(le, saisie.next_available, maintenant) === null) return [];
    const jours = saisie.delivery_days;
    // Les zones et points de retrait sont en texte libre. Leur détail reste sur la fiche.
    return [{
      slug, title, le,
      jours: jours !== null && Number.isInteger(jours) && jours >= 0 && jours <= 365 ? jours : null,
      inclus: saisie.fees === "included",
    }];
  }).sort((a, b) => Date.parse(b.le) - Date.parse(a.le)).slice(0, 3);
  return { bilan: bilanAvis(lots.flat()), liens, disponibilites, delai, reponses: reponsesRecentes(lots.flat(), maintenant) };
}

export type SignauxBoutique = Awaited<ReturnType<typeof signauxBoutique>>;
