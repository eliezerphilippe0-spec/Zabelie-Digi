/** Un panier par onglet par défaut. Ni utilisateur, ni prix, ni coordonnées en stockage. */
export const CLE_PANIER_VISITEUR = "zabelie:panier-visiteur:v1";
export const MAX_OFFRES_VISITEUR = 24;
export type Stockage = Pick<Storage, "getItem" | "setItem" | "removeItem">;
const reference = /^[a-z0-9][a-z0-9-]{0,159}$/;
const uuid = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/;

/** Les identifiants du catalogue de démonstration sont des slugs. */
export function referencesVisiteur(brut: unknown, base = false): string[] {
  if (!Array.isArray(brut) || brut.length > MAX_OFFRES_VISITEUR) return [];
  return [...new Set(brut.filter((id): id is string =>
    typeof id === "string" && (base ? uuid : reference).test(id)))];
}

/** Distinguer un panier vide d'une lecture refusée évite d'écraser une
 * sélection que le navigateur ne nous laisse pas consulter. */
function lireSelection(stockage: Stockage | null): string[] | null {
  if (!stockage) return null;
  try {
    const brut = stockage.getItem(CLE_PANIER_VISITEUR);
    return brut && brut.length < 4096 ? referencesVisiteur(JSON.parse(brut)) : [];
  } catch {
    return null;
  }
}

export function lirePanierVisiteur(stockage: Stockage | null): string[] {
  return lireSelection(stockage) ?? [];
}

/** Un quota dépassé ou une écriture bloquée laisse intacte la sélection. */
export function modifierPanierVisiteur(
  stockage: Stockage | null, id: string, action: "ajout" | "retrait",
): boolean {
  if (!stockage || !referencesVisiteur([id]).length) return false;
  try {
    const avant = lireSelection(stockage);
    if (!avant) return false;
    const apres = action === "ajout" ? [...new Set([...avant, id])] : avant.filter(ref => ref !== id);
    if (apres.length > MAX_OFFRES_VISITEUR) return false;
    if (apres.length) stockage.setItem(CLE_PANIER_VISITEUR, JSON.stringify(apres));
    else stockage.removeItem(CLE_PANIER_VISITEUR);
    if (typeof window !== "undefined") window.dispatchEvent(new Event(CLE_PANIER_VISITEUR));
    return true;
  } catch {
    return false;
  }
}

export type OffreVisiteur = {
  id: string;
  title: string;
  slug: string;
  creator: string;
  priceHTG: number;
};

/** Une reprise partielle ne retire que les lignes dont le serveur a confirmé l'ajout.
 * Le RPC de session ignore une référence déjà au panier (0058). */
export async function reprendrePanierVisiteur(
  ids: string[],
  ajouter: (id: string) => Promise<"ok" | "refus" | "interruption">,
  stockage: Stockage | null,
) {
  let incomplet = false;
  for (const id of referencesVisiteur(ids, true)) {
    const selection = lireSelection(stockage);
    if (!selection) return false;
    if (!selection.includes(id)) continue;
    const etat = await ajouter(id);
    if (etat === "interruption") return false;
    if (etat === "refus" || !modifierPanierVisiteur(stockage, id, "retrait")) incomplet = true;
  }
  return !incomplet;
}
