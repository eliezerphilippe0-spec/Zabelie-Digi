import { nextAvailabilityIsCurrent, availabilityNeedsReview, type ProductCommitment } from "@/lib/product-commitments";
import type { MarketplaceCopy } from "@/lib/marketplace-copy";

/* `listedDelay` : délai déjà affiché sur la fiche (badge ⏱️ d'un service), dans
 * la MÊME formulation. Sans engagement saisi, le bloc le reprend au lieu de dire
 * « non renseignées » sous un badge qui annonce ce délai ; le reste (lieu, frais,
 * disponibilité) reste dit non renseigné. Un engagement saisi prime toujours. */
export function ProductCommitmentDetails({
  value, labels, locale, href = "#contacter-vendeur", listedDelay = null, canContact = true, sameDay,
}: {
  value?: ProductCommitment;
  labels: MarketplaceCopy;
  locale: string;
  href?: string;
  listedDelay?: string | null;
  canContact?: boolean;
  sameDay?: string;
}) {
  const confirmeLe = value?.availability_confirmed_at;
  return <section className="mt-4 rounded-xl border border-line p-4 text-sm">
    <h2 className="titre-bloc">{labels.delivery}</h2>
    {!value && listedDelay !== null && <>
      <dl className="mt-3 space-y-2"><div><dt className="text-mist">{labels.listedDelay}</dt><dd>{listedDelay}</dd></div></dl>
      <p className="mt-2 text-mist">{labels.missingRest}</p>
    </>}
    {!value && listedDelay === null && <p className="mt-2 text-mist">{labels.missing}</p>}
    {value && <dl className="mt-3 space-y-2">
      {value.zones && <div><dt className="text-mist">{labels.zones}</dt><dd className="break-words">{value.zones}</dd></div>}
      {value.pickup && <div><dt className="text-mist">{labels.pickup}</dt><dd className="break-words">{value.pickup}</dd></div>}
      {value.delivery_days === 0 && sameDay
        ? <div><dt className="text-mist">{labels.listedDelay}</dt><dd>{sameDay}</dd></div>
        : value.delivery_days !== null && <div><dt className="text-mist">{labels.days}</dt><dd>{value.delivery_days}</dd></div>}
      {value.delivery_days === null && listedDelay !== null && <div><dt className="text-mist">{labels.listedDelay}</dt><dd>{listedDelay}</dd></div>}
      <div><dt className="text-mist">{labels.fees}</dt><dd>{value.fees === "included" ? labels.included : labels.quote}</dd></div>
      {value.next_available && nextAvailabilityIsCurrent(value.next_available) && <div><dt className="text-mist">{labels.next}</dt><dd>{new Date(value.next_available + "T12:00:00Z").toLocaleDateString(locale)}</dd></div>}
    </dl>}
    <p className="mt-3 text-xs text-mist">
      {confirmeLe && !availabilityNeedsReview(confirmeLe)
        ? `${labels.confirmed} ${new Date(confirmeLe).toLocaleDateString(locale, { timeZone: "America/Port-au-Prince" })}`
        : labels.unknown}
    </p>
    {canContact && <a href={href} className="mt-2 inline-flex min-h-11 items-center underline">{labels.ask}</a>}
  </section>;
}
