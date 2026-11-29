/** Même disponibilité côté affichage et checkout. Lecture serveur uniquement.
 * Sans secret de webhook, un paiement pourrait être encaissé sans confirmation.
 */
export function isStripeEnabled(env: NodeJS.ProcessEnv = process.env): boolean {
  const rate = Number(env.USD_HTG_RATE);
  return Boolean(env.STRIPE_SECRET_KEY?.trim())
    && Boolean(env.STRIPE_WEBHOOK_SECRET?.trim())
    && Number.isFinite(rate) && rate > 0;
}
