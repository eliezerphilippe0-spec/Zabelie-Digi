"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AddToCart } from "@/components/add-to-cart";
import { estOffreEssai, libelleEssai } from "@/lib/offre-essai";
import type { Lang } from "@/lib/i18n";
import type { ShoppingCopy } from "@/lib/shopping-ai-copy";
import type { ShoppingIntent, ShoppingResult } from "@/lib/shopping-ai";
import type { NiveauProximite } from "@/lib/proximite-niveaux";
import { isTrackedStockKind, isDownloadable, isProductKind, type ProductKind } from "@/lib/product-kind";
import { MessageErreur } from "@/components/message-erreur";
import { OCCASIONS, contientCoordonnees, estOccasion, lirePhraseAchat } from "@/lib/shopping-ai-phrase";

const EMPTY: ShoppingIntent = { query: "", need: "", budgetHtg: null, location: "", kind: null };
const FIELD = "champ mt-2";
/** Un niveau de proximité → le libellé de l’offre. Record : un niveau ajouté sans libellé casse la compilation. */
const PROXIMITE_LIBELLE: Record<NiveauProximite, "proxKatye" | "proxKomin" | "proxDepatman" | "proxAilleurs" | "proxInconnue"> = {
  katye: "proxKatye", komin: "proxKomin", depatman: "proxDepatman", ailleurs: "proxAilleurs", inconnue: "proxInconnue",
};
/** Quand le niveau vient des zones où le vendeur DÉCLARE livrer : le libellé l'attribue au vendeur. Seuls les niveaux proches ont une desserte. */
const DESSERTE_LIBELLE = { katye: "desserteKatye", komin: "desserteKomin", depatman: "desserteDepatman" } as const;

export function ShoppingAssistant({ lang, labels, conversational, sellerId, kindOptions, defaultLocation = "", communes, discovery, paiementFerme }: {
  communes: string[]; discovery: boolean; paiementFerme: string | null;
  lang: Lang; labels: ShoppingCopy; conversational: boolean; sellerId?: string; kindOptions: { value: ProductKind; label: string }[];
  /** La zone que l'acheteur a mémorisée (cookie), en toutes lettres : préremplie, visible et modifiable. */
  defaultLocation?: string;
}) {
  const [intent, setIntent] = useState<ShoppingIntent>({ ...EMPTY, location: defaultLocation });
  const [message, setMessage] = useState("");
  const [result, setResult] = useState<ShoppingResult | null>(null);
  const [turns, setTurns] = useState<{ text: string; user: boolean }[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const sending = useRef(false);
  const [notice, setNotice] = useState("");
  const guide = useRef<HTMLHeadingElement>(null);
  const results = useRef<HTMLHeadingElement>(null);
  const question = result?.question;
  useEffect(() => { if (result && !question) results.current?.focus(); }, [result, question]);
  const format = (n: number) => `${new Intl.NumberFormat(lang === "ht" ? "fr-HT" : lang).format(n)} HTG`;

  function edit(patch: Partial<ShoppingIntent>) {
    setIntent(old => ({ ...old, ...patch })); setResult(null); setError(""); setNotice("");
  }
  function prefill() {
    if (!message.trim() || busy) return;
    const lecture = lirePhraseAchat(message, intent, communes);
    edit(lecture.intent);
    if (lecture.alerte) { setNotice(labels[lecture.alerte]); return; }
    setNotice(labels.review);
    setMessage("");
    guide.current?.focus();
  }
  async function request(chat?: string) {
    if (sending.current) return;
    if ([intent.query, intent.need, intent.location, chat ?? ""].some(contientCoordonnees)) {
      setResult(null); setNotice(labels.sensitive); return;
    }
    setNotice("");
    sending.current = true; setBusy(true); setError(""); setResult(null);
    try {
      const response = await fetch("/api/ai/shopping", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ intent, lang, sellerId, ...(chat ? { message: chat } : {}) }),
        signal: AbortSignal.timeout(30_000) });
      if (!response.ok) { setError(response.status === 429 ? labels.limit : labels.error); return; }
      const data = await response.json() as ShoppingResult;
      setIntent(data.intent); setResult(data);
      if (chat) {
        setTurns(old => [...old, { text: chat, user: true }, { text: data.question ? labels[data.question] : data.recommendations.length ? labels.results : labels.empty, user: false }].slice(-12));
        setMessage("");
      }
    } catch { setError(labels.error); }
    finally { sending.current = false; setBusy(false); }
  }

  return <div className="space-y-6 noscript:hidden">
    <div className="grid items-start gap-5 lg:grid-cols-[2fr_3fr]">
      <section className="rounded-card border border-line bg-surface p-4 sm:p-5" aria-labelledby="shopping-phrase-title">
        <h2 id="shopping-phrase-title" className="titre-bloc"><label htmlFor="shopping-message">{labels.phrase}</label></h2>
        <form onSubmit={e => { e.preventDefault(); prefill(); }}>
          <textarea aria-describedby="shopping-privacy" id="shopping-message"
            value={message} onChange={e => { setMessage(e.target.value); setNotice(""); }}
            maxLength={1000} required disabled={busy} rows={3} className={FIELD} placeholder={labels.example} />
          <p id="shopping-privacy" className="mt-2 text-sm text-mist">{labels.local}</p>
          <button disabled={busy || !message.trim()} className="bouton bouton-secondaire mt-3">{labels.apply}</button>
        </form>
        {conversational && <details className="mt-3 border-t border-line">
          <summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold">{labels.remote}</summary>
          <p className="mb-3 text-sm text-mist">{labels.privacy}</p>
          <div role="log" aria-live="polite" aria-relevant="additions" className="space-y-3">
            {turns.map((turn, i) => <p key={i} className={`max-w-prose rounded-xl p-3 break-words ${turn.user ? "ml-auto bg-brand/10" : "bg-surface-2"}`}>{turn.text}</p>)}
          </div>
          <button type="button" disabled={busy || !message.trim()} onClick={() => void request(message.trim())}
            className="bouton bouton-secondaire mt-3">{busy ? labels.searching : labels.send}</button>
        </details>}
      </section>

      <section aria-labelledby="shopping-guided-title" className="min-w-0">
        <h2 id="shopping-guided-title" ref={guide} tabIndex={-1} className="titre-bloc scroll-mt-32">{labels.guided}</h2>
        <p className="mt-2 text-sm text-mist">{labels.guidedNote}</p>
        <p role="status" className="mt-2 text-sm font-semibold">{notice}</p>
        <form onSubmit={e => { e.preventDefault(); void request(); }} className="mt-4">
          <fieldset disabled={busy} className="grid min-w-0 gap-4 sm:grid-cols-2 sm:items-end">
            <label className="text-sm font-semibold">{labels.query}<input value={intent.query} onChange={e => edit({ query: e.target.value })} maxLength={160} required className={FIELD} /></label>
            <label className="text-sm font-semibold">{labels.budgetHtg}<input type="number" inputMode="numeric" min={0} max={2147483647} step={1} value={intent.budgetHtg ?? ""} onChange={e => edit({ budgetHtg: e.target.value === "" ? null : Number(e.target.value) })} required className={FIELD} /></label>
            <label className="text-sm font-semibold">{labels.location}<input list="shopping-communes" value={intent.location} onChange={e => edit({ location: e.target.value })} maxLength={120} className={FIELD} /></label>
            <label className="text-sm font-semibold">{labels.occasion}
              <select className={FIELD} value={intent.occasion ?? ""} onChange={e => edit({ occasion: estOccasion(e.target.value) ? e.target.value : null })}>
                <option value="">{labels.none}</option>
                {OCCASIONS.map(o => <option value={o} key={o}>{labels[o]}</option>)}
              </select>
            </label>
            <label className="text-sm font-semibold">{labels.need}<input value={intent.need} onChange={e => edit({ need: e.target.value })} maxLength={300} className={FIELD} /></label>
            <label className="text-sm font-semibold">{labels.type}<select value={intent.kind ?? ""} onChange={e => edit({ kind: isProductKind(e.target.value) ? e.target.value : null })} className={FIELD}>
              <option value="">{labels.allTypes}</option>
              {kindOptions.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
            </select></label>
          </fieldset>
          <datalist id="shopping-communes">{communes.map(c => <option key={c} value={c} />)}</datalist>
          <p className="mt-4 text-sm text-mist">{labels.explain}</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button disabled={busy} className="bouton bouton-primaire">{busy ? labels.searching : labels.search}</button>
            <button type="button" disabled={busy} onClick={() => { setIntent({ ...EMPTY, location: defaultLocation }); setResult(null); setTurns([]); setMessage(""); setError(""); setNotice(""); }} className="bouton bouton-texte">{labels.reset}</button>
          </div>
        </form>
      </section>
    </div>
    {error ? <MessageErreur>{error} <Link href="/catalogue" className="underline">{labels.catalog}</Link></MessageErreur> : null}
    {result && question ? <p role="status">{labels[question]}</p> : null}
    {result && !question ? <section aria-labelledby="shopping-results-title" aria-live="polite">
      <h2 id="shopping-results-title" ref={results} tabIndex={-1} className="titre-bloc scroll-mt-32">{labels.results}</h2>
      <div className="mt-2 flex flex-wrap items-center gap-x-3 text-sm">
        <p className="min-w-0 break-words">{[
          result.intent.query, result.intent.need,
          result.intent.occasion && labels[result.intent.occasion],
          result.intent.kind && kindOptions.find((option) => option.value === result.intent.kind)?.label,
          result.intent.budgetHtg !== null && "≤ " + format(result.intent.budgetHtg),
        ].filter(Boolean).join(" · ")}</p>
        <button type="button" className="bouton bouton-texte bouton-compact" onClick={() => guide.current?.focus()}>{labels.edit}</button>
      </div>
      {/* Ce que le serveur a COMPRIS de la localité : dit à l’acheteur, qui peut corriger. Non reconnue = le dire, ne pas classer en silence. */}
      {result.localite ? <p className="mt-3 text-sm font-semibold">{result.localite.zone ? labels.localite.replace("{zone}", result.localite.zone) : labels.localiteInconnue}</p> : null}
      {result.recommendations.length ? <>
        <p className="mt-3 text-sm text-mist">{labels.shortlist}</p>
        {result.recommendations.some(p => p.proximite) ? <p className="mt-2 text-sm text-mist">{labels.proxNote}</p> : null}
        <div className="mt-5 grid gap-4 lg:grid-cols-3">
          {result.recommendations.map(p => <article key={p.id} className="min-w-0 rounded-xl border border-line bg-surface p-5">
            <span className="numeric text-sm">{p.position}</span>
            <p className="mt-2 text-xs text-mist">{kindOptions.find(option => option.value === p.kind)?.label}</p>
            <h3 className="mt-2 break-words text-lg font-bold">{p.title}</h3>
            {p.proximite ? <p className="mt-2 text-xs font-semibold text-accent">{labels[p.dessert && (p.proximite === "katye" || p.proximite === "komin" || p.proximite === "depatman") ? DESSERTE_LIBELLE[p.proximite] : PROXIMITE_LIBELLE[p.proximite]]}</p> : null}
            <dl className="mt-4 space-y-3 text-sm">
              <div><dt className="text-mist">{labels.price}</dt><dd className="text-lg font-bold text-accent">{isTrackedStockKind(p.kind) ? `${labels.from} ` : ""}{format(p.priceHtg)}</dd></div>
              <div><dt className="text-mist">{labels.difference}</dt><dd>{p.priceDifferenceHtg > 0 ? "+" : ""}{format(p.priceDifferenceHtg)}</dd></div>
              <div><dt className="text-mist">{labels.matches}</dt><dd>{p.matchedTerms.join(" · ")}</dd></div>
              <div><dt className="text-mist">{labels.reviews}</dt><dd>{p.ratingAverage === null ? labels.noReviews : `${p.ratingAverage}/5 (${p.ratingCount})`}</dd></div>
              <div><dt className="text-mist">{labels.sellerFacts}</dt><dd className="break-words">{p.description || labels.noDescription}</dd></div>
            </dl>
            <Link href={discovery ? "/decouvrir/" + encodeURIComponent(p.slug) : `${lang === "fr" || lang === "ht" ? `/${lang}` : ""}/produit/${encodeURIComponent(p.slug)}`}
              prefetch={false} className="bouton bouton-secondaire mt-5 w-full">
              {discovery || paiementFerme || !p.priceHtg || estOffreEssai(p.slug) ? labels.open : labels.choose}
            </Link>
            <p className="mt-2 text-xs text-mist">{estOffreEssai(p.slug) ? libelleEssai[lang] : paiementFerme && p.priceHtg > 0 ? paiementFerme : labels.details}</p>
            {isDownloadable(p.kind) ? <p className="mt-2 text-xs text-mist">{labels.digitalNote}</p> : null}
            <AddToCart productId={p.id} labels={{ add: labels.add, adding: labels.adding, added: labels.added, seeCart: labels.seeCart, signin: labels.signin, error: labels.error }} />
          </article>)}
        </div>
        {!paiementFerme && <p className="mt-5 text-sm text-mist">{labels.finalPrice}</p>}
        {result.recommendations.some(p => isTrackedStockKind(p.kind)) && <p className="mt-3 text-sm text-mist">{labels.handover}</p>}
      </> : <p className="mt-4 text-mist">{labels.empty} <Link href="/catalogue" className="underline">{labels.catalog}</Link></p>}
    </section> : null}
  </div>;
}
