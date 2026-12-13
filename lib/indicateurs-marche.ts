import { estVenteReelle, type LigneVente } from "./vendeur-clients";

type Profil = { is_test: boolean; suspended_at: string | null } | null;
export type CommandeMesuree = LigneVente & {
  buyer: Profil;
  products: (NonNullable<LigneVente["products"]> & { seller: Profil }) | null;
  payments: { status: string }[];
};
const JOUR = 86400000;

function valable(c: CommandeMesuree, vendeur: string, date: number, debut: number, fin: number) {
  return c.buyer?.is_test === false && c.buyer.suspended_at === null &&
    c.products?.seller?.is_test === false && c.products.seller.suspended_at === null &&
    c.products?.seller_id === vendeur && !!c.buyer_id && c.buyer_id !== vendeur &&
    c.zabelie_payment_is_live === true && Number.isSafeInteger(c.amount_htg) && c.amount_htg > 0 &&
    date >= debut && date < fin;
}

// Même définition que zabelie_market_metrics. Plusieurs tentatives pour une
// même commande ne peuvent pas compter comme plusieurs ventes.
function confirmee(c: CommandeMesuree, vendeur: string) {
  return estVenteReelle(c, vendeur) && c.payments?.some(p => p.status === "confirmed");
}

/** 30 jours glissants. Une commande ouverte est dans le dénominateur,
 * même si elle n’a pas abouti. Les anciennes lignes au mode inconnu sont exclues. */
export function conversion(lignes: CommandeMesuree[], vendeur: string, fin: number) {
  let commencees = 0, confirmees = 0;
  for (const c of lignes) {
    if (!valable(c, vendeur, Date.parse(c.created_at), fin - 30 * JOUR, fin)) continue;
    commencees++;
    if (confirmee(c, vendeur)) confirmees++;
  }
  return commencees ? { commencees, confirmees, taux: Math.round(1000 * confirmees / commencees) / 10 } : null;
}

/** Deux semaines glissantes consécutives. Un seul vote par acheteur et par
 * offre dans chaque période. Seuls les identifiants des offres sont publics. */
export function tendances(lignes: CommandeMesuree[], offres: Map<string, string>, fin: number) {
  const semaine = fin - 7 * JOUR;
  const parOffre = new Map<string, [Set<string>, Set<string>]>();
  for (const c of lignes) {
    const date = Date.parse(c.created_at);
    const vendeur = offres.get(c.product_id);
    if (!vendeur || !valable(c, vendeur, date, fin - 14 * JOUR, fin) || !confirmee(c, vendeur)) continue;
    const groupes = parOffre.get(c.product_id) ?? [new Set<string>(), new Set<string>()];
    groupes[date >= semaine ? 1 : 0].add(c.buyer_id);
    parOffre.set(c.product_id, groupes);
  }
  return [...parOffre].flatMap(([id, [avant, apres]]) => {
    const gain = apres.size - avant.size;
    return apres.size >= 5 && gain > 0 ? [{ id, gain }] : [];
  }).sort((a, b) => b.gain - a.gain || a.id.localeCompare(b.id)).slice(0, 12).map(v => v.id);
}
