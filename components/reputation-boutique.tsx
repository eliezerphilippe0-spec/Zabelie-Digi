import Link from "next/link";
import { t, tn, type Lang } from "@/lib/i18n";
import { delaiAffichable, uniteDelai } from "@/lib/delai-constate";
import { SEUIL_NOTE_AFFICHEE } from "@/lib/note-affichee";
import type { SignauxBoutique } from "@/lib/reputation-boutique";
import { reputationLibelles } from "@/lib/reputation-libelles";
import { marketplaceCopy } from "@/lib/marketplace-copy";

export function AvisRecents({ bilan, lang, boutique = false }: {
  bilan: SignauxBoutique["bilan"]; lang: Lang; boutique?: boolean;
}) {
  if (!bilan.total) return null;
  const texte = reputationLibelles[lang];
  return (
    <div className="mt-3 max-w-xl text-sm">
      <p className="flex flex-wrap items-baseline gap-x-2">
        <strong className="numeric">{bilan.total} {tn(lang, bilan.total, "product.reviews.badge.one", "product.reviews.badge")}</strong>
        <span className="text-mist">{boutique ? texte.avisBoutique : texte.avisProduit}</span>
      </p>
      {bilan.total >= SEUIL_NOTE_AFFICHEE && (
        <ol aria-label={texte.repartition} className="mt-3 space-y-1 tabular-nums">
          {[5, 4, 3, 2, 1].map(note => (
            <li key={note} className="grid grid-cols-[3rem_minmax(0,1fr)_3rem] items-center gap-2">
              <span>{note}/5</span>
              <progress aria-hidden="true" max={bilan.total} value={bilan.notes[note - 1]}
                className="h-2 w-full overflow-hidden rounded-full [&::-moz-progress-bar]:bg-brand [&::-webkit-progress-bar]:bg-line [&::-webkit-progress-value]:bg-brand" />
              <span className="text-right">{bilan.notes[note - 1]}</span>
            </li>
          ))}
        </ol>
      )}
      {bilan.reponses > 0 && (
        <p className="mt-3 flex items-center justify-between gap-3">
          {texte.reponses}
          <strong className="numeric whitespace-nowrap">{bilan.reponses} / {bilan.total}</strong>
        </p>
      )}
    </div>
  );
}

export function ReputationBoutique({ lang, signaux }: { lang: Lang; signaux: SignauxBoutique }) {
  const texte = reputationLibelles[lang];
  const { bilan, disponibilites, liens, delai } = signaux;
  const conditions = marketplaceCopy(lang);
  const heures = delaiAffichable(delai);
  const unite = heures !== null ? uniteDelai(heures) : null;
  return (
    <section id="avis-boutique" aria-labelledby="titre-avis-boutique" className="mt-6 scroll-mt-44 border-t border-line pt-5">
      <h2 id="titre-avis-boutique" className="titre-bloc">{texte.boutique}</h2>
      <div className="grid gap-x-10 gap-y-3 text-sm lg:grid-cols-2">
        <div>
          <p className="mt-2 text-mist">
            {t(lang, "product.reviews.note")} {texte.seuil.replace("{n}", String(SEUIL_NOTE_AFFICHEE))}
          </p>
          <AvisRecents bilan={bilan} lang={lang} boutique />
          {signaux.reponses && <p className="mt-2 text-sm text-mist">
            {({
              fr: "Délai médian de réponse aux avis publics sur 90 jours",
              ht: "Tan medyàn pou reponn kòmantè piblik sou 90 jou",
              en: "Median reply time for public reviews over 90 days",
              es: "Tiempo mediano de respuesta a reseñas públicas en 90 días",
            })[lang]} · {signaux.reponses.heures || "< 1"} h (n = {signaux.reponses.n})
          </p>}
          {liens.length > 0 && (
            <ul className="mt-3 divide-y divide-line">
              {liens.map(({ slug, title, total }) => (
                <li key={slug}>
                  <Link prefetch={false} href={`/produit/${encodeURIComponent(slug)}#avis-produit`}
                    className="flex min-h-11 items-center justify-between gap-3 py-2">
                    <span className="min-w-0 break-words underline underline-offset-4">{title}</span>
                    <span className="shrink-0 text-mist">{total} {tn(lang, total, "product.reviews.badge.one", "product.reviews.badge")}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
        {(unite || disponibilites.length > 0) && (
          <div className="space-y-4 pt-2">
            {unite && delai && (
              <div>
                <p>{t(lang, "product.measured.delay", {
                  delay: t(lang, unite.cle, { n: String(unite.n) }), n: String(delai.nb),
                })}</p>
                <p className="mt-1 text-mist">{t(lang, "product.measured.note")}</p>
              </div>
            )}
            {disponibilites.length > 0 && (
              <div>
                <h3 className="text-base font-semibold">{texte.disponibilites}</h3>
                <p className="mt-1 text-mist">{texte.confirmer}</p>
                <ul className="mt-2 divide-y divide-line">
                  {disponibilites.map(({ slug, title, le, jours, inclus }) => (
                    <li key={slug} className="flex flex-wrap items-center justify-between gap-x-3 pb-2">
                      <Link prefetch={false} href={`/produit/${encodeURIComponent(slug)}#acheter`}
                        className="inline-flex min-h-11 min-w-0 items-center break-words underline underline-offset-4">
                        {title}
                      </Link>
                      <time dateTime={le} className="shrink-0 tabular-nums text-mist">
                        {new Date(le).toLocaleDateString(lang === "ht" ? "fr-HT" : lang, { timeZone: "America/Port-au-Prince" })}
                      </time>
                      <p className="basis-full text-mist">
                        {jours !== null && <>{jours === 0 ? t(lang, "product.delivery.sameday")
                          : tn(lang, jours, "product.delivery.days.one", "product.delivery.days", { days: String(jours) })} · </>}
                        {conditions.fees} · {inclus ? conditions.included : conditions.quote}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
