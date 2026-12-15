"use client";
import { normalizeRecipient, type RecipientInput, type RecipientLabels } from "@/lib/order-recipient";
import { ZoneRemise, type ZoneRemiseLabels } from "@/components/zone-remise";
import type { PointRetrait } from "@/lib/points-retrait";
import type { PointsRetraitLabels } from "@/components/points-retrait";
import type { ZoneOption } from "@/components/profile-form";
import type { ConditionZone } from "@/lib/zone-remise";

import { useRef, useState } from "react";
import Link from "next/link";
import { useSessionDraft, prepareCheckoutAttempt, readCheckoutAttempt, clearCheckoutAttempt, CHECKOUT_ATTEMPT_MAX_AGE } from "@/lib/use-session-draft";
import type { MarketplaceCopy } from "@/lib/marketplace-copy";
import { useRouter } from "next/navigation";
import { appelSession } from "@/lib/appel-session";
import type { IssueAppel } from "@/lib/appel-session";
import {
  normaliserNumeroHaiti,
  operateurDouteux,
  type Operateur,
} from "@/lib/rechaj";

export type BuyOption = {
  /**
   * `gratis` (0087) n'est pas un moyen de paiement : c'est l'absence de
   * paiement. Le serveur l'IGNORE de toute façon — il déduit le rail du prix
   * relu en base — donc l'envoyer ne donne aucun pouvoir au client. Il figure
   * ici pour que le bouton porte le bon libellé et le bon état de chargement.
   */
  rail: "moncash" | "stripe" | "zelle" | "gratis" | "kobara";
  label: string;
  /**
   * `kobara` (0106) est une PASSERELLE, pas un opérateur : le même rail
   * encaisse NatCash ou MonCash selon ce champ. Deux options peuvent donc
   * partager `rail: "kobara"` en ne différant que par là — c'est pourquoi
   * l'état de chargement est indexé sur `cleOption()` et non sur `rail`, sans
   * quoi cliquer « NatCash » allumerait aussi le bouton « MonCash ».
   */
  kobaraProvider?: "natcash" | "moncash" | "kobara";
};

/** Identité d'une option à l'écran — `rail` seul ne suffit plus (voir ci-dessus). */
export function cleOption(o: BuyOption): string {
  return o.kobaraProvider ? `${o.rail}:${o.kobaraProvider}` : o.rail;
}

export type ErrorLabels = {
  generic: string;
  network: string;
  provider: string; // code provider_unavailable renvoyé par l'API (BL-114)
};

/** Variante d'un produit physique (chantier B). */
export type VariantChoice = {
  id: string;
  label: string | null;
  priceHTG: number;
  compareHTG?: number | null;
  options?: BuyOption[];
  available: number;
};

export type StockLabels = {
  chooseVariant: string;
  outOfStock: string;
  lastUnits: string;   // contient {n}
  inStock: string;     // contient {n}
  variantOut: string;
  variantDefault: string; // libellé d'une variante sans nom
};

/**
 * Champ « numéro à recharger » (0099) — absent pour tout produit qui n'est pas
 * une recharge. Deux saisies, comme chez tous les revendeurs : un chiffre faux
 * est irrécupérable, et l'erreur ne se voit qu'après que le crédit est parti.
 */
export type RechajLabels = {
  title: string;
  placeholder: string;
  confirm: string;
  mismatch: string;
  invalid: string;
  warning: string; // contient {operateur}
  hint: string;
};

export type CouponLabels = {
  have: string;
  placeholder: string;
  apply: string;
  applied: string; // contient {percent} et {price}
  invalid: string;
};

const fmtHtg = (n: number) => `${new Intl.NumberFormat("fr-HT").format(n)} HTG`;

/**
 * Lance le checkout sur le rail choisi : POST /api/checkout { productId, rail }
 * puis redirection (passerelle MonCash/Stripe, ou page d'instructions Zelle).
 * La confirmation se fait toujours serveur-à-serveur — jamais ici.
 * Les options sont construites CÔTÉ SERVEUR (rails activés + libellés i18n) ;
 * une seule option = bouton simple (parcours MVP inchangé).
 */
export function BuyButton({
  productId, offerId, recommendationSource,
  draftScope,
  trustLabels,
  options,
  variants,
  stockLabels,
  othersLabel,
  loadingLabel = "Redirection…",
  coupon,
  rechaj,
  ageMinimum,
  recipient,
  zoneRemise,
  errors,
}: {
  productId: string;
  offerId?: string;
  recommendationSource?: string;
  draftScope?: string;
  trustLabels?: Pick<MarketplaceCopy, "resume" | "draft" | "reconnect" | "paymentReview" | "resumeAttempt" | "checkingAttempt" | "attemptUnavailable">;
  options: BuyOption[];
  /** Variantes physiques. Absent = produit digital, parcours inchangé. */
  variants?: VariantChoice[];
  stockLabels?: StockLabels;
  /** Petit titre au-dessus des rails secondaires (ex. « Diaspora ? … »). */
  othersLabel?: string;
  loadingLabel?: string;
  /** Libellés i18n du champ code promo (absent = champ masqué). */
  coupon?: CouponLabels;
  /** Recharge (0099) : absent = produit ordinaire, parcours inchangé. */
  rechaj?: { labels: RechajLabels; operateur: Operateur | null };
  /** Âge minimum (0115) : absent = aucune restriction, parcours inchangé. */
  ageMinimum?: { age: number; label: string };
  /** Libellés i18n des erreurs (BL-113 : l'échec aussi doit parler KR). */
  errors?: ErrorLabels;
  recipient?: RecipientLabels;
  /** Zone de remise (0161) : absent = produit non physique, parcours inchangé. */
  zoneRemise?: { zones: ZoneOption[]; couverture: string[]; conditions: ConditionZone[]; points: PointRetrait[]; pointsLabels: PointsRetraitLabels; locale: string; labels: ZoneRemiseLabels };
}) {
  const router = useRouter();
  const [deliveryZoneId, setDeliveryZoneId] = useState<string | null>(null);
  const [forSomeone, setForSomeone] = useState(false);
  const [recipientFields, setRecipientFields, clearDraft] = useSessionDraft<Omit<RecipientInput, "consent">>(draftScope ? `zabelie:recipient:${draftScope}:${productId}` : undefined,
    { name: "", phone: "", locality: "", note: "" },
    (v): v is Omit<RecipientInput, "consent"> => Boolean(v && typeof v === "object" && ["name", "phone", "locality", "note"].every(k => typeof (v as Record<string, unknown>)[k] === "string" && String((v as Record<string, unknown>)[k]).length <= 500)));
  const [consent, setConsent] = useState(false);
  const recipientInput = { ...recipientFields, consent };
  const [uncertain, setUncertain, clearReview, reviewLoaded] = useSessionDraft<boolean>(`zabelie:checkout-review:${draftScope ?? "visitor"}:${productId}`, false,
    (v): v is boolean => typeof v === "boolean", CHECKOUT_ATTEMPT_MAX_AGE);
  const [retryKey, setRetryKey, clearRetry, retryLoaded] = useSessionDraft<string | null>(`zabelie:checkout-retry:${draftScope ?? "visitor"}:${productId}`, null,
    (v): v is string | null => v === null || typeof v === "string" && /^[0-9a-f-]{36}$/i.test(v), CHECKOUT_ATTEMPT_MAX_AGE);
  const recipientValue = forSomeone ? normalizeRecipient(recipientInput) : null;
  const [loadingRail, setLoadingRail] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [recovering, setRecovering] = useState(false);
  const checkoutAttempt = useRef<{ intent: string; key: string } | null>(null);
  const submitting = useRef(false);
  const attemptStorageKey = `zabelie:checkout-attempt:${draftScope ?? "visitor"}:${productId}`;
  const [showCoupon, setShowCoupon] = useState(false);
  const [code, setCode] = useState("");
  const [applied, setApplied] = useState<{ percent: number; priceHtg: number } | null>(null);
  const [couponError, setCouponError] = useState(false);
  const [checking, setChecking] = useState(false);
  // Première variante EN STOCK par défaut : l'acheteur n'a rien à faire si le
  // produit n'a qu'une déclinaison disponible.
  const [variantId, setVariantId] = useState<string | null>(
    () => variants?.find((v) => v.available > 0)?.id ?? variants?.[0]?.id ?? null
  );
  /* Recharge (0099). Deux champs distincts, jamais un copier-coller de l'un
     dans l'autre : c'est la double saisie qui attrape le chiffre faux, et
     l'industrie entière la pratique parce que le crédit parti ne revient pas. */
  const [numero, setNumero] = useState("");
  const [numeroBis, setNumeroBis] = useState("");
  const numeroOk = normaliserNumeroHaiti(numero);
  const bisOk = normaliserNumeroHaiti(numeroBis);
  const numeroConcorde = Boolean(numeroOk && bisOk && numeroOk === bisOk);
  // Avertissement, jamais refus : les blocs d'opérateur viennent de résumés qui
  // se contredisent, et la portabilité du numéro suffirait à rendre tout
  // blocage faux (lib/rechaj.ts).
  const douteux = Boolean(
    numeroOk && rechaj && operateurDouteux(numeroOk, rechaj.operateur)
  );
  const rechajBloque = Boolean(rechaj) && !numeroConcorde;
  /* Âge minimum (0115). La case n'est pas une formalité d'interface : le
     serveur refuse la commande sans elle et garde la déclaration. Jamais
     pré-cochée — une attestation qu'on n'a pas donnée n'en est pas une. */
  const [ageAtteste, setAgeAtteste] = useState(false);
  const ageBloque = Boolean(ageMinimum) && !ageAtteste;
  const achatBloque = rechajBloque || ageBloque;

  const selected = variants?.find((v) => v.id === variantId) ?? null;
  const soldOut = Boolean(variants && variants.every((v) => v.available <= 0));
  const selectedOut = Boolean(selected && selected.available <= 0);

  /* Même porte que l'achat. Ce chemin portait le même `res.json()` nu : un 500
     y disait « code invalide », c'est-à-dire accusait la saisie de l'acheteur
     d'une panne de serveur. Faute de libellé distinct pour le refus et le
     réseau (le champ n'en a qu'un), les deux rendent « code invalide » — mais
     un 401 mène désormais à la connexion au lieu de mentir. */
  async function applyCoupon() {
    if (!code.trim()) return;
    setChecking(true);
    setCouponError(false);
    const issue = await appelSession<{ valid?: boolean; percent?: number; priceHtg?: number }>(
      "/api/coupons/validate",
      { productId, code, variantId: variantId ?? undefined },
    );
    setChecking(false);

    if (issue.etat === "connexion") {
      router.push(issue.vers);
      return;
    }
    if (issue.etat !== "ok" || !issue.data.valid) {
      setApplied(null);
      setCouponError(true);
      return;
    }
    setApplied({ percent: issue.data.percent ?? 0, priceHtg: issue.data.priceHtg ?? 0 });
  }

  /* Le chemin de l'argent passe par `appelSession` (lib/appel-session.ts), et
     c'est CE bouton qui a motivé la porte : sa version précédente lisait
     `await res.json()` sans garde, si bien qu'un 500 au corps non-JSON levait
     et tombait dans le `catch` du réseau — l'acheteur lisait « Connexion
     impossible » devant une panne SERVEUR, changeait de réseau, et
     recommençait. Mesuré le 2026-09-05 (parcours acheteur). Les quatre issues
     sont désormais distinctes, et `reseau` ne couvre plus que le cas où la
     requête n'est jamais partie. */
  async function handleBuy(option: BuyOption) {
    if (submitting.current || loadingRail || uncertain || !reviewLoaded || !retryLoaded) return;
    if (!navigator.onLine) { setError(errors?.network ?? "Connexion impossible."); return; }
    if (recipient && forSomeone && !recipientValue) { setError(recipient.invalid); return; }
    setLoadingRail(cleOption(option));
    setError(null);

    const body = {
      productId, offerId, recommendationSource,
      rail: option.rail,
      // Passerelle Kobara : l'opérateur derrière le rail. Le serveur le
      // revalide contre une liste fermée — ce champ ne donne aucun pouvoir.
      kobaraProvider: option.kobaraProvider,
      // Produit physique : la variante décide du stock réservé. Le serveur
      // revérifie tout — c'est lui qui refuse si l'unité est partie.
      variantId: variantId ?? undefined,
      quantity: variantId ? 1 : undefined,
      // Le code n'est transmis que s'il a été validé (le serveur revalide
      // et consomme atomiquement — la vérité du prix reste en base).
      couponCode: applied ? code : undefined,
      // Recharge : la forme NORMALISÉE, jamais la saisie brute. Le serveur
      // renormalise de toute façon — il ne fait confiance à rien d'ici.
      rechajNumero: numeroOk ?? undefined,
      // Âge (0115) : un booléen exact, envoyé seulement pour une fiche
      // restreinte. Le serveur relit le seuil en base et exige `true`.
      ageAttestation: ageMinimum ? ageAtteste : undefined,
      recipient: recipient && forSomeone ? recipientInput : undefined,
      // Zone de remise (0161) : classification facultative, jamais une condition.
      deliveryZoneId: zoneRemise ? deliveryZoneId ?? undefined : undefined,
    };
    const intent = JSON.stringify(body);
    submitting.current = true;
    try {
      const key = await prepareCheckoutAttempt(attemptStorageKey, intent,
        retryKey ?? (checkoutAttempt.current?.intent === intent ? checkoutAttempt.current.key : undefined));
      checkoutAttempt.current = { intent, key };
    } catch {
      submitting.current = false;
      setLoadingRail(null);
      setError(errors?.generic ?? "Une erreur est survenue.");
      return;
    }
    let issue: IssueAppel<{ redirectUrl?: string; checkoutState?: "ready" | "complete" }>;
    // Reload/closed connection during this POST cannot become a fresh order.
    // The draft setter persists immediately, before any gateway navigation.
    setUncertain(true);
    try {
      issue = await appelSession("/api/checkout", { ...body, checkoutKey: checkoutAttempt.current.key });
    } catch {
      setUncertain(true);
      setLoadingRail(null);
      setError(errors?.generic ?? "Une erreur est survenue.");
      return;
    } finally { submitting.current = false; }

    if (issue.etat === "connexion") {
      setUncertain(false);
      // Préserve le contexte : retour automatique sur la page produit
      // après connexion (le point de friction n°1 à l'achat).
      router.push(issue.vers);
      return;
    }

    if (issue.etat === "refus") {
      if (issue.code === "provider_unavailable" || issue.code === "checkout_attempt_conflict" || issue.statut >= 500) {
        // An operator timeout may have created a session. Review the
        // existing purchase instead of offering a second payment attempt.
        setUncertain(true);
      } else if (issue.code === "coupon_invalid" && coupon) {
        setRetryKey(checkoutAttempt.current.key);
        setUncertain(false);
        // Bilingue (i18n) + retour à l'état sans remise : l'acheteur
        // re-choisit en connaissance de cause, jamais de prix plein en douce.
        setApplied(null);
        setCouponError(true);
        setError(coupon.invalid);
      } else {
        setRetryKey(checkoutAttempt.current.key);
        setUncertain(false);
        setError(
          issue.code === "provider_unavailable" && errors
            ? errors.provider
            : (issue.error ?? errors?.generic ?? "Une erreur est survenue.")
        );
      }
      setLoadingRail(null);
      return;
    }

    if (issue.etat === "reseau") {
      setError(errors?.network ?? "Connexion impossible. Réessayez.");
      setUncertain(true);
      setLoadingRail(null);
      return;
    }

    // Redirection vers le rail (URL absolue opérateur ou page interne). Une
    // réponse OK sans destination n'est pas une réussite : sans ce garde,
    // `window.location.href` recevait la chaîne « undefined ».
    const destination = typeof issue.data?.redirectUrl === "string" ? issue.data.redirectUrl : "";
    if (!destination) {
      setUncertain(true);
      setError(errors?.generic ?? "Une erreur est survenue.");
      setLoadingRail(null);
      return;
    }
    clearDraft();
    // Keep the identity while the external payment can still be pending.
    // Going back from the operator must not create a second purchase.
    if (issue.data.checkoutState === "complete") {
      clearCheckoutAttempt(attemptStorageKey);
      clearReview();
      clearRetry();
      setRetryKey(null);
      setUncertain(false);
    } else {
      setUncertain(true);
    }
    // A back/forward-cache restore can retain this component. Keep the
    // purchase locked, but leave its read-only recovery action available.
    setLoadingRail(null);
    if (destination.startsWith("/")) {
      router.push(destination);
    } else {
      window.location.assign(destination);
    }
  }

  async function resumeAttempt() {
    if (submitting.current || recovering) return;
    if (!navigator.onLine) { setError(errors?.network ?? "Connexion impossible."); return; }
    const key = checkoutAttempt.current?.key ?? readCheckoutAttempt(attemptStorageKey);
    if (!key) { setError(trustLabels?.attemptUnavailable ?? errors?.generic ?? "Une erreur est survenue."); return; }
    submitting.current = true;
    setRecovering(true);
    setError(null);
    let issue: IssueAppel<{ redirectUrl?: string; checkoutState?: "ready" | "pending" | "review" | "complete" | "retryable"; retryAllowed?: boolean }>;
    try {
      issue = await appelSession("/api/checkout", { productId, checkoutKey: key, recoveryOnly: true });
    } catch {
      setError(trustLabels?.attemptUnavailable ?? errors?.generic ?? "Une erreur est survenue.");
      return;
    } finally {
      submitting.current = false;
      setRecovering(false);
    }
    if (issue.etat === "connexion") { router.push(issue.vers); return; }
    if (issue.etat === "refus" && issue.statut === 404) {
      // No stored order was found. Keep its identity even if the original
      // request is still finishing, then let the buyer revalidate normally.
      setRetryKey(key);
      setUncertain(false);
      return;
    }
    if (issue.etat === "ok" && issue.data?.checkoutState === "retryable" && issue.data.retryAllowed === true) {
      // The server has proved that this order has no payment/session. Only
      // then may the normal validation flow prepare it, with its same key.
      setRetryKey(key);
      setUncertain(false);
      return;
    }
    if (issue.etat !== "ok" || typeof issue.data?.redirectUrl !== "string" || !issue.data.redirectUrl || !["ready", "pending", "review", "complete"].includes(issue.data.checkoutState ?? "")) {
      setError(trustLabels?.attemptUnavailable ?? errors?.generic ?? "Une erreur est survenue.");
      return;
    }
    if (issue.data.checkoutState !== "ready" && !issue.data.redirectUrl.startsWith("/")) {
      setError(trustLabels?.attemptUnavailable ?? errors?.generic ?? "Une erreur est survenue.");
      return;
    }
    if (issue.data.checkoutState === "complete") {
      clearCheckoutAttempt(attemptStorageKey);
      clearReview();
      clearRetry();
      setRetryKey(null);
      setUncertain(false);
    }
    const destination = issue.data.redirectUrl;
    if (destination.startsWith("/")) router.push(destination);
    else window.location.assign(destination);
  }

  const [primary, ...others] = selected?.options ?? options;
  // Le titre « Diaspora ? Payez en USD » ne coiffe que les rails en USD :
  // NatCash et MonCash via Kobara (0106) sont en gourdes et passent au-dessus.
  const autresHtg = others.filter((o) => o.rail !== "stripe" && o.rail !== "zelle");
  const autresUsd = others.filter((o) => o.rail === "stripe" || o.rail === "zelle");
  const busy = loadingRail !== null || uncertain || !reviewLoaded || !retryLoaded;

  const stockBadge = (n: number) => {
    if (!stockLabels) return null;
    if (n <= 0) return { text: stockLabels.outOfStock, tone: "text-danger-text" };
    if (n <= 3)
      return {
        text: stockLabels.lastUnits.replace("{n}", String(n)),
        tone: "text-warning-text",
      };
    return {
      text: stockLabels.inStock.replace("{n}", String(n)),
      tone: "text-success-text",
    };
  };

  const autreBouton = (o: BuyOption) => (
    <button
      key={cleOption(o)}
      onClick={() => handleBuy(o)}
      disabled={busy || soldOut || selectedOut || achatBloque}
      className="w-full rounded-xl border border-line bg-surface/60 px-6 py-2.5 text-sm font-semibold text-cloud transition hover:border-brand/60 disabled:opacity-60"
    >
      {loadingRail === cleOption(o) ? loadingLabel : o.label}
    </button>
  );

  return (
    <div>
      {uncertain && <div role="alert" className="mb-4 text-sm">
        <p>{trustLabels?.paymentReview ?? trustLabels?.reconnect}</p>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <button type="button" onClick={resumeAttempt} disabled={recovering || loadingRail !== null} className="inline-flex min-h-11 items-center rounded-xl border border-line px-3 disabled:opacity-50">
            {recovering ? trustLabels?.checkingAttempt ?? loadingLabel : trustLabels?.resumeAttempt ?? "Reprendre cette tentative"}
          </button>
          <Link href="/mes-achats" className="inline-flex min-h-11 items-center underline">{trustLabels?.resume ?? "Mes achats"}</Link>
        </div>
      </div>}
      {zoneRemise && <ZoneRemise zones={zoneRemise.zones}
        couverture={zoneRemise.couverture} conditions={zoneRemise.conditions} points={zoneRemise.points} pointsLabels={zoneRemise.pointsLabels} locale={zoneRemise.locale} labels={zoneRemise.labels} disabled={busy} onChange={setDeliveryZoneId}/>}
      {recipient && <fieldset className="mb-5 rounded-xl border border-line p-4">
        <legend className="sr-only">{recipient.toggle}</legend>
        <label className="flex min-h-11 items-center gap-3 text-sm font-semibold"><input type="checkbox" checked={forSomeone} onChange={e => setForSomeone(e.target.checked)} disabled={busy}/>{recipient.toggle}</label>
        {forSomeone && <div className="mt-3 space-y-3">
          <p className="text-xs text-mist">{recipient.hint}</p>
          {draftScope && trustLabels && <p className="text-xs text-mist">{trustLabels.draft}</p>}
          {(["name", "phone", "locality", "note"] as const).map(field => <label key={field} className="block text-sm">
            <span>{recipient[field]}</span>
            <input className="mt-1 min-h-11 w-full rounded-xl border border-line bg-ink/40 px-3 text-base" type={field === "phone" ? "tel" : "text"} autoComplete="off"
              maxLength={field === "name" ? 100 : field === "phone" ? 30 : field === "locality" ? 160 : 500}
              value={recipientInput[field]} disabled={busy} onChange={e => setRecipientFields(prev => ({ ...prev, [field]: e.target.value }))}/>
          </label>)}
          <label className="flex min-h-11 items-start gap-3 py-2 text-xs"><input type="checkbox" className="mt-1" checked={recipientInput.consent} disabled={busy} onChange={e => setConsent(e.target.checked)}/>{recipient.consent}</label>
          {recipientValue && <p className="rounded-lg border border-line p-3 text-sm"><strong>{recipient.summary}</strong><br/>{recipientValue.full_name} · +509 {recipientValue.phone}<br/>{recipientValue.locality}</p>}
        </div>}
      </fieldset>}
      {/* ── Variantes (produit physique) ───────────────────────────────── */}
      {variants && variants.length > 0 && (
        <div className="mb-4">
          {/* Sélecteur seulement s'il y a un vrai choix : une variante
              implicite (filtre à huile) n'affiche que l'état du stock. */}
          {(variants.length > 1 || variants[0].label) && stockLabels && (
            <>
              <p className="mb-2 text-sm font-semibold text-cloud">
                {stockLabels.chooseVariant}
              </p>
              <div className="flex flex-wrap gap-2">
                {variants.map((v) => {
                  const out = v.available <= 0;
                  const active = v.id === variantId;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      disabled={out}
                      aria-pressed={active}
                      onClick={() => { setVariantId(v.id); setApplied(null); setCouponError(false); }}
                      className={`rounded-xl border px-3 py-2 text-sm transition ${
                        active
                          ? "border-brand bg-brand/10 text-cloud"
                          : "border-line text-mist hover:border-brand/50"
                      } ${out ? "cursor-not-allowed line-through opacity-50" : ""}`}
                    >
                      {v.label ?? stockLabels.variantDefault}{" "}
                      <span className="ml-2 text-xs opacity-80">
                        {v.compareHTG && v.compareHTG > v.priceHTG ? <><s className="mr-2">{fmtHtg(v.compareHTG)}</s>{" "}</> : null}
                        {fmtHtg(v.priceHTG)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {/* État du stock — toujours visible : un catalogue fantôme détruit
              la confiance plus vite qu'une rupture annoncée. */}
          {selected &&
            (() => {
              const badge = stockBadge(selected.available);
              return badge ? (
                <p className={`mt-2 text-sm font-semibold ${badge.tone}`}>
                  {badge.text}
                </p>
              ) : null;
            })()}
        </div>
      )}

      {/* ── Numéro à recharger (0099) ───────────────────────────────────────
          Placé AVANT le prix et le bouton, dans l'ordre que suivent tous les
          revendeurs : opérateur (c'est le rayon), numéro, montant (c'est la
          fiche). Deux saisies : la seconde n'est pas une politesse, c'est le
          seul filet contre le chiffre faux — une fois le crédit envoyé,
          personne ne le reprend, ni le vendeur ni l'opérateur. */}
      {rechaj && (
        <div className="mb-4 rounded-2xl border border-line bg-surface/60 p-4">
          <p className="text-sm font-semibold text-cloud">{rechaj.labels.title}</p>
          <div className="mt-3 grid gap-2">
            <input
              value={numero}
              onChange={(e) => setNumero(e.target.value)}
              placeholder={rechaj.labels.placeholder}
              aria-label={rechaj.labels.placeholder}
              inputMode="tel"
              autoComplete="tel-national"
              maxLength={20}
              className="numeric min-h-11 w-full rounded-xl border border-line bg-surface px-3 py-2 text-base text-cloud placeholder:text-mist focus:border-brand/60 focus:outline-none"
            />
            <input
              value={numeroBis}
              onChange={(e) => setNumeroBis(e.target.value)}
              placeholder={rechaj.labels.confirm}
              aria-label={rechaj.labels.confirm}
              inputMode="tel"
              // Pas d'autocomplétion sur la confirmation : le navigateur
              // remplirait les deux champs d'un coup et la double saisie ne
              // vérifierait plus rien.
              autoComplete="off"
              maxLength={20}
              className="numeric min-h-11 w-full rounded-xl border border-line bg-surface px-3 py-2 text-base text-cloud placeholder:text-mist focus:border-brand/60 focus:outline-none"
            />
          </div>

          {/* Un seul message à la fois, du plus bloquant au plus consultatif. */}
          {numero.trim() !== "" && !numeroOk && (
            <p className="mt-2 text-xs text-danger-text">{rechaj.labels.invalid}</p>
          )}
          {numeroOk && numeroBis.trim() !== "" && !numeroConcorde && (
            <p className="mt-2 text-xs text-danger-text">{rechaj.labels.mismatch}</p>
          )}
          {numeroConcorde && douteux && rechaj.operateur && (
            <p className="mt-2 text-xs text-warning-text">
              {rechaj.labels.warning.replace("{operateur}", rechaj.operateur)}
            </p>
          )}
          <p className="mt-2 text-xs text-mist">{rechaj.labels.hint}</p>
        </div>
      )}

      {ageMinimum && (
        <label className="mb-4 flex min-h-11 items-start gap-3 rounded-2xl border border-line bg-surface/60 p-4 text-sm text-cloud">
          <input
            type="checkbox"
            className="mt-1"
            checked={ageAtteste}
            disabled={busy}
            onChange={(e) => setAgeAtteste(e.target.checked)}
          />
          <span>{ageMinimum.label}</span>
        </label>
      )}

      {/* Code promo (V-13) */}
      {coupon && !applied && !showCoupon && (
        <button
          type="button"
          onClick={() => setShowCoupon(true)}
          className="inline-flex min-h-11 items-center mb-3 text-xs text-mist underline-offset-2 hover:text-cloud hover:underline"
        >
          {coupon.have}
        </button>
      )}
      {coupon && !applied && showCoupon && (
        <div className="mb-3 flex gap-2">
          <input
            value={code}
            onChange={(e) => {
              setCode(e.target.value.toUpperCase());
              setCouponError(false);
            }}
            placeholder={coupon.placeholder}
            aria-label={coupon.placeholder}
            maxLength={24}
            className="code-lisible min-h-11 min-w-0 flex-1 rounded-xl border border-line bg-surface/60 px-3 py-2 text-base uppercase text-cloud placeholder:normal-case placeholder:text-mist focus:border-brand/60 focus:outline-none"
          />
          <button
            type="button"
            onClick={applyCoupon}
            disabled={checking || !code.trim()}
            className="rounded-xl border border-line px-4 py-2 text-sm font-semibold text-cloud transition hover:border-brand/60 disabled:opacity-50"
          >
            {checking ? "…" : coupon.apply}
          </button>
        </div>
      )}
      {coupon && couponError && (
        <p className="mb-2 text-xs text-danger-text">{coupon.invalid}</p>
      )}
      {coupon && applied && (
        <p className="mb-3 text-sm font-semibold text-success-text">
          {coupon.applied
            .replace("{percent}", String(applied.percent))
            .replace("{price}", fmtHtg(applied.priceHtg))}
        </p>
      )}

      <button
        onClick={() => handleBuy(primary)}
        disabled={busy || soldOut || selectedOut || achatBloque}
        className="w-full rounded-xl bg-brand px-6 py-3 text-sm font-semibold text-on-brand transition hover:opacity-90 disabled:opacity-60"
      >
        {soldOut || selectedOut
          ? (stockLabels?.variantOut ?? "Indisponible")
          : loadingRail === cleOption(primary)
            ? loadingLabel
            : primary.label}
      </button>

      {others.length > 0 && (
        <div className="mt-3">
          {autresHtg.length > 0 && (
            <div className="grid gap-2">{autresHtg.map(autreBouton)}</div>
          )}
          {autresUsd.length > 0 && (
            <div className={autresHtg.length > 0 ? "mt-3" : undefined}>
              {othersLabel && (
                <p className="text-center text-xs text-mist">{othersLabel}</p>
              )}
              <div className="mt-2 grid gap-2">{autresUsd.map(autreBouton)}</div>
            </div>
          )}
        </div>
      )}

      {error && <p className="mt-2 text-center text-xs text-danger-text">{error}</p>}
    </div>
  );
}
