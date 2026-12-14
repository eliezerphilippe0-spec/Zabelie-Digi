import { t, type Lang } from "@/lib/i18n";
import { estOffreEssai, libelleEssai } from "@/lib/offre-essai";
import { paiementEnLigneProposable } from "@/lib/payment-availability";

export function EtatOffre({ lang, slug, prix }: { lang: Lang; slug: string; prix: number }) {
  const message = estOffreEssai(slug) ? libelleEssai[lang]
    : prix > 0 && !paiementEnLigneProposable() ? t(lang, "availability.payment.closed") : null;
  return message ? <span data-availability="" className="text-xs font-semibold text-cloud">{message}</span> : null;
}
