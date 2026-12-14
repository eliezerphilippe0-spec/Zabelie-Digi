type Offre = { id: string; creatorId: string | null };
import { estOffreEssai } from "./offre-essai";
import { isDownloadable, type ProductKind } from "./product-kind";
import { revisionOffre } from "./qualite-offre";
import type { ProductCommitment } from "./product-commitments";

/** Les dates ne concernent pas les fichiers. Un échec de lecture ne vaut
 * jamais une rupture. Aucun changement de statut des annonces en base. */
export function selonFraicheur<T extends Offre & { slug: string; kind: ProductKind }>(
  lot: T[], conditions: Map<string, ProductCommitment> | null, maintenant = Date.now(),
) {
  const priorite = (p: T) => {
    if (estOffreEssai(p.slug)) return 3;
    if (!conditions || isDownloadable(p.kind)) return 0;
    const c = conditions.get(p.id);
    if (!c?.availability_confirmed_at) return 1;
    return revisionOffre(c.availability_confirmed_at, c.next_available, maintenant) ? 0 : 2;
  };
  const poids = new Map(lot.map(p => [p.id, priorite(p)]));
  return [...lot].sort((a,b) => poids.get(a.id)! - poids.get(b.id)!);
}
export const TAILLE_VITRINE = 60;

/** Un tour par boutique. L’ordre de publication est conservé au sein de chaque boutique. */
export function varierVendeurs<T extends Offre>(items: readonly T[], dejaEnVue?: string | null): T[] {
  const tours = new Map<string, number>();
  if (dejaEnVue) tours.set(dejaEnVue, 1);
  const lots: T[][] = [];
  for (const item of items) {
    const vendeur = item.creatorId;
    const tour = vendeur ? (tours.get(vendeur) ?? 0) : 0;
    (lots[tour] ??= []).push(item);
    if (vendeur) tours.set(vendeur, tour + 1);
  }
  return lots.flat();
}

/** Si un import a rempli toute la fenêtre, une seule lecture complémentaire
 * suffit pour réintroduire les autres vendeurs. Pas de requête par boutique. */
export async function chargerSelection<T extends Offre>(
  recents: T[], horsBoutique: (vendeur: string) => Promise<T[]>,
): Promise<T[]> {
  const vendeur = recents[0]?.creatorId;
  if (!vendeur || recents.length !== TAILLE_VITRINE || recents.some(p => p.creatorId !== vendeur)) return recents;
  const autres = await horsBoutique(vendeur).catch(() => []);
  if (!autres.length) return recents;
  const uniques = new Map(recents.map(p => [p.id, p]));
  for (const offre of autres) if (!uniques.has(offre.id)) uniques.set(offre.id, offre);
  const retenus = new Set(varierVendeurs([...uniques.values()]).slice(0, TAILLE_VITRINE));
  // Les rangées chronologiques gardent leur sens, même en présence d’un import.
  return [...uniques.values()].filter(p => retenus.has(p));
}
