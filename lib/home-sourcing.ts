type Offre = { id: string; creatorId: string | null };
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
