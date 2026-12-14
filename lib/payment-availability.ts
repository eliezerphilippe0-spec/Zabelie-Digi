import { resolveMonCashMode } from "@/lib/moncash";
import { isKobaraEnabled, resolveKobaraMode } from "@/lib/kobara";
import { isStripeEnabled } from "@/lib/stripe-config";
import { isZelleEnabled } from "@/lib/zelle";
import type { I18nKey } from "@/lib/i18n";

export type MonCashAvailability = "production" | "sandbox" | "unavailable";

/** Indication publique pour une offre payante, avec les mêmes conditions que
 * la fiche. Le serveur valide toujours le paiement au moment de la commande. */
export function paiementEnLigneProposable(env: NodeJS.ProcessEnv = process.env): boolean {
  const taux = Number(env.USD_HTG_RATE);
  return monCashDirectProposable(env) || kobaraProposable(env)
    || (Number.isFinite(taux) && taux > 0 && (stripeProposable(env) || isZelleEnabled(env)));
}
export const MONCASH_AVAILABILITY_LABELS: Record<MonCashAvailability, I18nKey> = {
  production: "availability.moncash.production",
  sandbox: "availability.moncash.sandbox",
  unavailable: "availability.moncash.unavailable",
};

/** Server-only configuration signal, not a successful-payment or merchant-approval proof.
 * No credentials are returned, logged, or sent to the browser. */
export function getMonCashAvailability(env: NodeJS.ProcessEnv = process.env): MonCashAvailability {
  if (env.KOBARA_MONCASH?.trim() === "true" && getKobaraAvailability(env) === "production") return "production";
  return monCashDirectAvailability(env);
}

/** Le rail MonCash DIRECT seul, sans le raccourci Kobara : la même lecture sert
 *  au libellé (`getMonCashAvailability`) et au garde (`monCashDirectProposable`). */
function monCashDirectAvailability(env: NodeJS.ProcessEnv): MonCashAvailability {
  try {
    const { mode } = resolveMonCashMode(env.MONCASH_MODE);
    if (!env.MONCASH_CLIENT_ID?.trim() || !env.MONCASH_CLIENT_SECRET?.trim()) return "unavailable";
    return mode;
  } catch {
    return "unavailable";
  }
}

/**
 * LE RAIL MONCASH DIRECT PEUT-IL ÊTRE PROPOSÉ ? (audit du 2026-11-10, P0-2 ;
 * durci le 2026-11-28 sur décision du porteur)
 *
 * SOURCE UNIQUE de la décision pour le rail direct : la fiche, le panier, le
 * checkout et le paiement groupé l'appellent tous, et rien d'autre.
 *
 * Sur le déploiement de PRODUCTION (`VERCEL_ENV`), vrai SEULEMENT si la
 * disponibilité affichée au public vaut « production » : `MONCASH_MODE`
 * explicitement `production` ET les deux identifiants. Tout le reste est
 * refusé — identifiants absents, mode absent, vide, invalide, et désormais
 * aussi un `sandbox` EXPLICITE. Le porteur a tranché (2026-11-28) : en
 * production, un rail qui n'est pas en mode production n'est pas proposé au
 * public, et le serveur le refuse. Avant, le pied de page disait « MonCash en
 * phase de test : aucun paiement réel » pendant que la fiche rendait un bouton
 * MonCash actif : deux sources de vérité, désormais une.
 *
 * ⚠️ Hors production, TOUJOURS vrai, et c'est voulu : le local, les Preview et
 * six configurations e2e tournent sans identifiants et se servent du 502 de
 * l'opérateur comme simulation de panne. Même découpe que `garderProduction`
 * (`lib/moncash.ts`) : `VERCEL_ENV`, jamais `NODE_ENV`, qui vaut aussi
 * « production » sur un build de Preview ou de test.
 *
 * ⚠️ Ce n'est pas `getMonCashAvailability` : celle-ci rend « production » dès
 * que MonCash passe par Kobara, ce qui ne dit rien du rail DIRECT. Les deux
 * partagent `monCashDirectAvailability`.
 */
export function monCashDirectProposable(env: NodeJS.ProcessEnv = process.env): boolean {
  if (env.VERCEL_ENV !== "production") return true;
  return monCashDirectAvailability(env) === "production";
}

/**
 * LE RAIL KOBARA (NatCash, et MonCash via Kobara) PEUT-IL ÊTRE PROPOSÉ ?
 * (2026-11-28, décision du porteur)
 *
 * SOURCE UNIQUE de la décision pour Kobara, appelée aux quatre mêmes endroits
 * que `monCashDirectProposable`. MonCash via Kobara n'a pas de garde propre :
 * son bouton vit SOUS celui-ci, et son paiement passe par le rail `kobara`.
 *
 * Sur la PRODUCTION (`VERCEL_ENV`), vrai SEULEMENT si `getKobaraAvailability`
 * — la lecture qui fait aussi le libellé public — vaut « production » : les
 * deux secrets, `KOBARA_MODE=live` explicite, et une clé `kbr_sk_live_`. La
 * seule présence des deux clés ne suffit plus : sans mode valide, le pied de
 * page dit « NatCash (bientôt) » et le serveur refuse.
 *
 * ⚠️ Hors production, IDENTIQUE à l'ancien garde (`isKobaraEnabled`, les deux
 * secrets présents) : rien ne change pour le local, les Preview ni les e2e.
 */
export function kobaraProposable(env: NodeJS.ProcessEnv = process.env): boolean {
  if (env.VERCEL_ENV !== "production") {
    return isKobaraEnabled(env.KOBARA_SECRET_KEY ?? "", env.KOBARA_WEBHOOK_SECRET ?? "");
  }
  return getKobaraAvailability(env) === "production";
}

/**
 * LE RAIL STRIPE (carte, USD) PEUT-IL ÊTRE PROPOSÉ ? (2026-11-28, même règle du
 * porteur que MonCash direct et Kobara)
 *
 * SOURCE UNIQUE de la décision pour Stripe, appelée aux quatre mêmes endroits
 * (fiche, panier, checkout, paiement groupé). Ne porte que sur la PROPOSITION
 * et la CRÉATION d'un nouveau paiement : les webhooks et la réconciliation des
 * paiements déjà créés lisent toujours `isStripeEnabled`.
 *
 * Sur la PRODUCTION (`VERCEL_ENV`), vrai SEULEMENT si `getStripeAvailability`
 * — la lecture qui fait aussi le libellé public — vaut « production » : ce
 * qu'exige déjà `isStripeEnabled` (clé, secret de webhook, taux) ET une clé
 * secrète `sk_live_`. Avant, une clé `sk_test_` posée en production ouvrait le
 * bouton et la pastille « Actif », pendant que la commande s'enregistrait avec
 * `zabelie_payment_is_live = false`.
 *
 * ⚠️ Hors production, IDENTIQUE à l'ancien garde (`isStripeEnabled`) : rien ne
 * change pour le local, les Preview ni les e2e.
 */
export function stripeProposable(env: NodeJS.ProcessEnv = process.env): boolean {
  if (env.VERCEL_ENV !== "production") return isStripeEnabled(env);
  return getStripeAvailability(env) === "production";
}

/** Disponibilité de Stripe : « production » = configuré avec une clé `sk_live_`,
 *  « sandbox » = configuré avec une autre clé (de test), sinon « unavailable ». */
export function getStripeAvailability(env: NodeJS.ProcessEnv = process.env): MonCashAvailability {
  if (!isStripeEnabled(env)) return "unavailable";
  return env.STRIPE_SECRET_KEY?.trim().startsWith("sk_live_") ? "production" : "sandbox";
}

/** Pastille et libellés publics de Stripe : « Actif » ⇔ `stripeProposable`.
 *  En production avec une clé de test : « En test » ; sans configuration :
 *  « Bientôt ». Hors production, identique à l'ancien `isStripeEnabled() ?
 *  "active" : "soon"`. */
export function etatStripe(env: NodeJS.ProcessEnv = process.env): EtatPaiement {
  return stripeProposable(env) ? "active" : etatDisponibilite(getStripeAvailability(env), "soon");
}

export function getKobaraAvailability(env: NodeJS.ProcessEnv = process.env): MonCashAvailability {
  if (!isKobaraEnabled(env.KOBARA_SECRET_KEY ?? "", env.KOBARA_WEBHOOK_SECRET ?? "")) return "unavailable";
  const { mode, source } = resolveKobaraMode(env.KOBARA_MODE);
  if (source !== "explicite" || !env.KOBARA_SECRET_KEY?.trim().startsWith(`kbr_sk_${mode}_`)) return "unavailable";
  if (mode === "live") return "production";
  // The default public host rejects sandbox keys; no sandbox host is guessed.
  try {
    const base = new URL(env.KOBARA_API_BASE || "https://api.kobara.app");
    return base.protocol === "https:" && base.hostname !== "api.kobara.app" ? "sandbox" : "unavailable";
  } catch { return "unavailable"; }
}

export function getNatCashAvailabilityKey(env: NodeJS.ProcessEnv = process.env): I18nKey {
  const state = getKobaraAvailability(env);
  return state === "production" ? "availability.natcash.production" :
    state === "sandbox" ? "availability.natcash.sandbox" : "footer.natcash";
}

export type EtatPaiement = "active" | "test" | "soon" | "off";

/** Pastille du pied de page. « Actif » UNIQUEMENT en production — jamais par défaut. */
export function etatDisponibilite(d: MonCashAvailability, sinon: "soon" | "off"): EtatPaiement {
  return d === "production" ? "active" : d === "sandbox" ? "test" : sinon;
}
