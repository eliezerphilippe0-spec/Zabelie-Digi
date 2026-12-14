type Ligne = { id: string; creatorId: string | null; creator: string; priceHTG: number };
type Vendeur = { nom: string; nombre: number; total: number };

/** Calcul serveur sur les montants du catalogue, avant variantes et frais de remise.
 * Une boutique sans identifiant reste distincte des autres, même à nom identique. */
export function recapitulatifPanier(lignes: readonly Ligne[]) {
  const vus = new Set<string>();
  const groupes = new Map<string, Vendeur>();
  let total = 0;
  for (const { id, creatorId, creator, priceHTG } of lignes) {
    if (vus.has(id)) continue;
    if (!Number.isSafeInteger(priceHTG) || priceHTG < 0 || !Number.isSafeInteger(total + priceHTG)) {
      throw new Error("Prix du panier invalide");
    }
    vus.add(id);
    total += priceHTG;
    const cle = creatorId ?? `offre:${id}`;
    const groupe = groupes.get(cle) ?? { nom: creator, nombre: 0, total: 0 };
    groupe.nombre++;
    groupe.total += priceHTG;
    groupes.set(cle, groupe);
  }
  return { nombre: vus.size, total, vendeurs: [...groupes.values()] };
}

export type RecapitulatifPanier = ReturnType<typeof recapitulatifPanier>;
