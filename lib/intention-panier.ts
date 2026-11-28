/**
 * L'INTENTION D'AJOUT AU PANIER, gardée le temps d'une connexion.
 *
 * Mesuré sur zabelie.com : un visiteur non connecté clique « Ajouter au
 * panier », passe par `/connexion?next=<fiche>`, revient sur la fiche… et
 * l'article n'est pas dans son panier. Rien ne le lui dit ; il doit recliquer.
 *
 * Le remède est étroit : ce n'est PAS un panier visiteur. On garde seulement
 * « ce clic-là, sur ce produit-là », dans le `sessionStorage` de l'onglet, et
 * on le rejoue UNE fois par l'API normale (`POST /api/panier`) au retour
 * connecté sur la même fiche.
 *
 * Pourquoi pas un paramètre d'URL : un lien forgé (`?ajouter=<id>`) pourrait
 * remplir le panier de n'importe qui. Le `sessionStorage` n'est écrit que par
 * un clic réel dans cet onglet, et aucune page ne le lit ailleurs.
 *
 * Usage unique : l'intention est effacée AVANT l'appel, qu'il réussisse ou
 * non. Si l'effacement échoue, rien ne part — mieux vaut un clic de plus
 * qu'un ajout en double à chaque rechargement.
 */

export const CLE_INTENTION_PANIER = "zabelie:intention-panier";
/** Au-delà, le visiteur a abandonné : un ajout surprise serait pire qu'un oubli. */
export const DUREE_INTENTION_PANIER_MS = 30 * 60_000;

type Stockage = Pick<Storage, "getItem" | "setItem" | "removeItem">;

/** Note l'intention juste avant la redirection vers la connexion. */
export function poserIntentionPanier(stockage: Stockage | null, productId: string, maintenant: number): void {
  if (!stockage || !productId) return;
  try {
    stockage.setItem(CLE_INTENTION_PANIER, JSON.stringify({ productId, at: maintenant }));
  } catch {
    /* Stockage bloqué : le comportement d'avant (recliquer) reste entier. */
  }
}

/**
 * Faut-il rejouer l'ajout pour la fiche affichée ? Rend `true` au plus une
 * fois par intention posée ; l'intention est alors déjà effacée.
 *
 * - stockage absent ou illisible → `false` ;
 * - intention illisible ou expirée → effacée, `false` ;
 * - autre produit → laissée telle quelle (elle expirera), `false` ;
 * - visiteur toujours non connecté → laissée telle quelle, `false` : aucun
 *   appel, donc aucune redirection, donc aucune boucle.
 */
export function reprendreIntentionPanier(
  stockage: Stockage | null,
  { productId, connecte, maintenant }: { productId: string; connecte: boolean; maintenant: number },
): boolean {
  if (!stockage || !productId) return false;
  try {
    const brut = stockage.getItem(CLE_INTENTION_PANIER);
    if (!brut) return false;
    let lue: unknown = null;
    try { lue = JSON.parse(brut); } catch { /* traité comme illisible ci-dessous */ }
    const intention = lue as { productId?: unknown; at?: unknown } | null;
    const at = typeof intention?.at === "number" ? intention.at : NaN;
    if (
      typeof intention?.productId !== "string" ||
      !Number.isFinite(at) ||
      at > maintenant ||
      maintenant - at >= DUREE_INTENTION_PANIER_MS
    ) {
      stockage.removeItem(CLE_INTENTION_PANIER);
      return false;
    }
    if (intention.productId !== productId || !connecte) return false;
    stockage.removeItem(CLE_INTENTION_PANIER);
    return true;
  } catch {
    return false;
  }
}
