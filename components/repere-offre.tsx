import { budgetRemise, reperesFiche } from "@/lib/fiche-acheteur";
import { formatDigitalSize, type DigitalManifest } from "@/lib/digital-studio";
import type { DigitalDetails } from "@/lib/digital-details";
import { t, tn, type Lang } from "@/lib/i18n";
import { marketplaceCopy } from "@/lib/marketplace-copy";
import { availabilityNeedsReview, nextAvailabilityIsCurrent, type ProductCommitment } from "@/lib/product-commitments";
import { isDownloadable, isService, isTrackedStockKind } from "@/lib/product-kind";
import type { ProductView } from "@/lib/products";
import type { PhysicalView } from "@/lib/products-physical";
import { formatHTG } from "@/lib/sample-data";
import type { chargerZoneRemise } from "@/lib/zone-remise-serveur";

type Conditions = Awaited<ReturnType<typeof chargerZoneRemise>>;

/** Rendu serveur, lisible même sans le sélecteur de commune du paiement. */
export function RepereOffre({ lang, produit, physique, engagement, conditions, tarifFlash, fichier, manifeste }: {
  lang: Lang;
  produit: Pick<ProductView, "kind" | "deliveryDays" | "serviceIncludes">;
  physique: PhysicalView | null;
  engagement?: ProductCommitment;
  conditions: Conditions;
  tarifFlash?: number;
  fichier?: DigitalDetails;
  manifeste?: DigitalManifest;
}) {
  const texte = reperesFiche[lang];
  const copie = marketplaceCopy(lang);
  const locale = lang === "ht" ? "fr-HT" : lang;
  const classe = "mt-2 space-y-1 rounded-xl border border-line bg-surface/40 p-3 text-sm";
  if (isService(produit.kind)) {
    const delai = engagement?.delivery_days ?? produit.deliveryDays;
    const prochaine = engagement?.next_available;
    const confirmer = availabilityNeedsReview(engagement?.availability_confirmed_at ?? null);
    return <div className={classe}>
      {produit.serviceIncludes[0] && <p className="line-clamp-2">{produit.serviceIncludes[0]}</p>}
      {delai != null && delai !== produit.deliveryDays && <p>{delai === 0 ? t(lang, "product.delivery.sameday")
        : tn(lang, delai, "product.delivery.days.one", "product.delivery.days", { days: String(delai) })}</p>}
      {!confirmer && prochaine && nextAvailabilityIsCurrent(prochaine) &&
        <p>{copie.next} · {new Date(prochaine + "T12:00:00Z").toLocaleDateString(locale, { timeZone: "America/Port-au-Prince" })}</p>}
      {engagement?.pickup && <p>{engagement.pickup}</p>}
      <p className="text-mist">{texte.service}</p>
    </div>;
  }
  if (isDownloadable(produit.kind)) {
    const tailles = manifeste?.files.map(f => f.size_bytes) ?? [];
    const taille = tailles.length && tailles.every(n => n != null && n > 0)
      ? formatDigitalSize(tailles.reduce<number>((total, n) => total + (n ?? 0), 0), lang) : null;
    return <div className={classe}>
      {(fichier?.formats || taille) && <p className="font-semibold">{[fichier?.formats, taille].filter(Boolean).join(" · ")}</p>}
      <div className="flex flex-wrap gap-x-4">
        {manifeste?.preview && <a className="inline-flex min-h-11 items-center underline" href="#digital-preview">{t(lang, "studio.preview")}</a>}
        <a className="inline-flex min-h-11 items-center underline" href="#digital-details-title">{t(lang, "digital.title")}</a>
      </div>
      <p className="text-mist">{t(lang, "digital.access")}</p>
    </div>;
  }
  if (!isTrackedStockKind(produit.kind)) return null;
  const etat = physique?.specs?.condition;
  const variantes = physique?.variants ?? [];
  const prix = [...new Set(variantes.filter(v => v.available > 0).map(v => tarifFlash ?? v.priceHTG))];
  const zones = new Map(conditions?.zones.map(z => [z.id, z]));
  const annonces = conditions?.conditions.filter(c => zones.has(c.zoneId)) ?? [];
  return <div className={classe}>
    {etat && <p>{t(lang, etat === "nef" ? "specs.condition.nef" : "specs.condition.dezyem")}</p>}
    {variantes.length ? <ul>
      {variantes.slice(0, 3).map(v => <li key={v.id}>
        {[v.label, v.available > 0 ? t(lang, "product.stock.in", { n: String(v.available) }) : t(lang, "product.stock.out"),
          v.available > 0 ? formatHTG(tarifFlash ?? v.priceHTG) : null].filter(Boolean).join(" · ")}
      </li>)}
    </ul> : <p>{copie.unknown}</p>}
    {variantes.length > 3 && <details>
      <summary className="cursor-pointer py-3">{t(lang, "product.stock.choose")}</summary>
      {variantes.slice(3).map(v => <p key={v.id}>
        {v.label} · {v.available > 0 ? formatHTG(tarifFlash ?? v.priceHTG) : t(lang, "product.stock.out")}
      </p>)}
    </details>}
    {annonces.length ? <details>
      <summary className="min-h-11 cursor-pointer py-3 font-semibold">{texte.zones}</summary>
      <ul className="space-y-3">
        {annonces.map(c => {
          const z = zones.get(c.zoneId)!;
          const parent = z.parent_id ? zones.get(z.parent_id)?.label : null;
          const estimation = budgetRemise(prix.length === 1 ? prix[0] : null, c.feeHtg, c.pausedUntil);
          return <li key={c.zoneId} className="border-t border-line pt-2">
            <p className="font-semibold">{[parent, z.label].filter(Boolean).join(" · ")}</p>
            {c.pausedUntil
              ? <p>{t(lang, "zr.paused", { date: new Date(c.pausedUntil).toLocaleDateString(locale, { timeZone: "America/Port-au-Prince" }) })}</p>
              : <>
                <p>{copie.fees} · {c.feeHtg == null ? texte.incomplet : formatHTG(c.feeHtg)}</p>
                <p>{copie.listedDelay} · {c.delayHours == null ? texte.incomplet : t(lang, "zr.unit.hours", { n: String(c.delayHours) })}</p>
                {estimation !== null && <p className="font-semibold">{texte.estimation} · {formatHTG(estimation)}</p>}
              </>}
          </li>;
        })}
      </ul>
      <p className="mt-2 text-mist">{t(lang, "zr.terms.note")}</p>
    </details> : <p>{copie.fees} · {engagement?.fees === "included" ? copie.included : texte.incomplet}</p>}
  </div>;
}
