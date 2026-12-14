import { supportCopy } from "@/lib/support-copy";
import { PartageRemise } from "@/components/partage-remise";
import { etapeAchat } from "@/lib/suivi-proche";
import { suiviProche } from "@/lib/suivi-proche-libelles";
import { OrderHelp } from "@/components/order-help";
import { ProductOffers } from "@/components/product-offers";
import { Prix } from "@/components/prix";
import { apresAchat } from "@/lib/apres-achat-serveur";
import { offerCopy } from "@/lib/product-offer-copy";
import { decouverteCopy } from "@/lib/decouvertes-copy";
import { isService } from "@/lib/product-kind";
import { marketplaceCopy } from "@/lib/marketplace-copy";
import { OrderPaymentRecovery } from "@/components/order-status-poll";
import { whatsappHref } from "@/lib/whatsapp";
import { RecipientDetails } from "@/components/recipient-details";
import { ZoneCommande } from "@/components/zone-commande";
import { HandoverCodeBuyer } from "@/components/handover-code";
import { zonesDesCommandes } from "@/lib/zone-remise-serveur";
import type { OrderRecipient } from "@/lib/order-recipient";
import Link from "next/link";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { ReviewForm } from "@/components/review-form";
import { FulfillmentAction } from "@/components/fulfillment-actions";
import { getReviewedOrderIds } from "@/lib/reviews";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/products";
import { formatHTG, type ProductKind } from "@/lib/sample-data";
import { isDownloadable, pickByKind } from "@/lib/product-kind";
import { isMissingColumn } from "@/lib/products";
import { cleEtatRemise, estEtatRemise, lireLimiteRemise, type EtatRemise } from "@/lib/fulfillment";
import { getLang } from "@/lib/i18n-server";
import { t, type Lang, type I18nKey } from "@/lib/i18n";

/**
 * Où en est la remise, pour un produit qui ne se télécharge PAS.
 * Rien n'est promis au nom de Zabelie : la plateforme ne livre pas.
 */
function remiseLabel(kind: ProductKind | undefined, lang: Lang): string | null {
  if (!kind) return null;
  /* ⚠️ C'ÉTAIT DU FRANÇAIS EN DUR, dans une application kreyòl-first à quatre
   * langues — trouvé le 2026-08-27 en analysant les pages. Un acheteur kreyòl
   * lisait « Remise à convenir avec le vendeur » sur SA page d'achats.
   * Les clés sont les mêmes que celles des groupes du panier : un seul
   * vocabulaire pour la remise, deux écrans. */
  const cle = pickByKind<I18nKey | null>(kind, {
    file: null,
    service: "purchases.mode.service",
    physical: "purchases.mode.physical",
  });
  return cle ? t(lang, cle) : null;
}

import { PURCHASE_PAGE_SIZE, PURCHASE_VIEWS, purchaseView, purchaseKind, purchasePage, purchaseHref, purchaseIsConfirmed, purchaseStatusKey, purchaseViewKeys } from "@/lib/purchase-center";
import { EtatVide } from "@/components/etat-vide";

export const dynamic = "force-dynamic";
export const metadata = { title: "Mes achats — Zabelie", robots: { index: false, follow: false } };

type OrderRow = {
  id: string;
  /** null tant que la migration 0042 n'est pas appliquée (code avant schéma). */
  order_ref: string | null;
  status: string;
  amount_htg: number;
  created_at: string;
  product: { id: string; title: string; slug: string; kind: ProductKind } | null;
};

async function Shell({ children }: { children: React.ReactNode }) {
  const lang = await getLang();
  return (
    <div className="bg-grain min-h-dvh">
      <SiteNav />
      <main id="main" className="mx-auto max-w-5xl px-5 py-16">
        <h1>{t(lang, "purchases.title")}</h1>
        <p className="mt-3 max-w-2xl text-sm text-mist">{t(lang, "purchases.intro")}</p>
        {children}
        <Link href="/aide#probleme" className="bouton bouton-texte bouton-compact mt-6">
          {t(lang, "aide.problem.title")}
        </Link>
      </main>
      <SiteFooter />
    </div>
  );
}

export default async function MesAchatsPage({ searchParams }: {
  searchParams: Promise<{ vue?: string | string[]; page?: string | string[] }>;
}) {
  const [params, lang] = await Promise.all([searchParams, getLang()]);
  const view = purchaseView(params.vue);
  const page = purchasePage(params.page);
  const kind = purchaseKind(view);
  if (!isSupabaseConfigured()) {
    return (
      <Shell>
        <p className="mt-4 text-sm text-mist">
          {t(lang, "purchases.unavailable")}
        </p>
      </Shell>
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    // i18n (revue 2026-08-10, UX-03) : ce mur est la destination du bouton
    // le plus visible de l'en-tête — il était écrit en dur en français, servi
    // tel quel à un visiteur kreyòl. La dette du reste de la page (libellés
    // de commandes) est au registre OPS_TODO ; ce bloc-ci est le premier
    // écran que voit un anonyme, il ne pouvait pas attendre.
    const langAnon = await getLang();
    return (
      <Shell>
        <p className="mt-4 text-sm text-mist">{t(langAnon, "purchases.login.b")}</p>
        <Link
          href={`/connexion?next=${encodeURIComponent(purchaseHref(view, page))}`}
          className="bouton bouton-primaire bouton-compact mt-4"
        >
          {t(langAnon, "nav.login")}
        </Link>
      </Shell>
    );
  }

  // Session client + explicit buyer scope. Filter before pagination; keep
  // archived/inaccessible product joins in the complete order history.
  const buyerId = user.id;
  // Archived/draft products must remain visible inside the authenticated buyer’s history.
  // Every service-role query below is explicitly scoped to this verified buyer id.
  const orderReader = createAdminClient();
  function queryOrders(withReference: boolean) {
    const relation = kind ? "product:products!orders_product_id_fkey!inner(id,title, slug, kind)" : "product:products!orders_product_id_fkey(id,title, slug, kind)";
    let query = orderReader.from("orders")
      .select(`id, ${withReference ? "order_ref," : ""} status, amount_htg, created_at, ${relation}`)
      .eq("buyer_id", buyerId);
    if (kind) query = query.eq("product.kind", kind);
    return query.order("created_at", { ascending: false }).order("id", { ascending: false })
      .range((page - 1) * PURCHASE_PAGE_SIZE, page * PURCHASE_PAGE_SIZE);
  }
  let result = await queryOrders(true);
  if (isMissingColumn(result.error)) result = await queryOrders(false);
  if (result.error) {
    console.error("[purchases] order history unavailable", { code: result.error.code });
    return <Shell><div role="alert" className="mt-6 rounded-xl border border-line p-5">
      <p>{t(lang, "purchases.load.error")}</p>
      <Link href={purchaseHref(view, page)} className="mt-3 inline-flex min-h-11 items-center underline">{t(lang, "purchases.retry")}</Link>
    </div></Shell>;
  }
  const allRows = (result.data ?? []) as unknown as OrderRow[];
  const hasNext = allRows.length > PURCHASE_PAGE_SIZE;
  const orders = allRows.slice(0, PURCHASE_PAGE_SIZE);
  const [reviewed, suite] = await Promise.all([
    getReviewedOrderIds(orders.filter((o) => purchaseIsConfirmed(o.status)).map((o) => o.id)),
    apresAchat(orders, buyerId),
  ]);
  const decouverte = decouverteCopy(lang);

  const { data: recipients, error: recipientReadError } = orders.length
    ? await supabase.from("zabelie_order_recipients").select("order_id,full_name,phone,locality,note").in("order_id", orders.map(o => o.id))
    : { data: [], error: null };
  const recipientByOrder = new Map((recipients ?? []).map(r => [r.order_id, r as OrderRecipient]));
  // Zone de remise structurée (0161) : lue sous la session de l'acheteur.
  const zoneParCommande = await zonesDesCommandes(supabase, orders.map(o => o.id), lang);

  /* ── Suivi de remise (0043) ───────────────────────────────────────────────
   * Lu avec le client de SESSION : la RLS de `zabelie_fulfillment` n'ouvre la
   * ligne qu'à l'acheteur de la commande et au vendeur du produit. Aucun
   * service role ici — ce serait contourner la garantie qu'on vient d'écrire.
   *
   * La requête se dégrade si la table n'existe pas : même règle que le repli
   * `order_ref` ci-dessus, le code peut devancer le schéma sur une base en
   * retard (Preview, base de développement), et une page d'achats ne tombe pas
   * pour un suivi absent. */
  type SuiviRow = {
    order_id: string;
    status: EtatRemise;
    shipped_at: string | null;
    shipment_note: string | null;
  };
  let suivis = new Map<string, SuiviRow>();
  if (orders.length > 0) {
    const { data: suiviData } = await supabase
      .from("zabelie_fulfillment")
      .select("order_id, status, shipped_at, shipment_note")
      .in(
        "order_id",
        orders.map((o) => o.id)
      );
    suivis = new Map(
      ((suiviData ?? []) as unknown as SuiviRow[])
        .filter((s) => estEtatRemise(s.status))
        .map((s) => [s.order_id, s])
    );
  }

  // Le délai d'auto-réception vit dans une table révoquée au navigateur : seul
  // le service role la lit, et UNIQUEMENT pour cet entier — aucune requête sur
  // des données d'utilisateur ne passe par ce client ici.
  const joursReception =
    suivis.size > 0
      ? await lireLimiteRemise(createAdminClient(), "auto_receive_days", 7)
      : 7;

  function blocRemise(suivi: SuiviRow | undefined, lg: Lang) {
    if (!suivi) return null;
    const echeance =
      suivi.status === "shipped" && suivi.shipped_at
        ? new Date(
            new Date(suivi.shipped_at).getTime() + joursReception * 86_400_000
          ).toLocaleString(lg === "ht" ? "fr-HT" : lg, { timeZone: "America/Port-au-Prince", dateStyle: "medium", timeStyle: "long" })
        : null;
    return (
      <div className="mt-1 flex flex-col items-end gap-1">
        <span className="text-xs text-mist">{t(lg, cleEtatRemise(suivi.status))}</span>
        {suivi.shipment_note && (
          <span className="max-w-xs text-right text-xs text-mist">
            {t(lg, "ship.note", { note: suivi.shipment_note })}
          </span>
        )}
        {echeance && (
          <span className="max-w-xs text-right text-xs text-mist">
            {t(lg, "ship.deadline", { date: echeance })}
          </span>
        )}
        {/* Code de remise (0163) : l'acheteur le lit ICI et le dit au vendeur devant l'objet. Il existe tant
            que la remise n'est pas faite (`awaiting_shipment` comme `shipped`) : une remise en main propre
            n'a souvent jamais été déclarée. */}
        {(suivi.status === "awaiting_shipment" || suivi.status === "shipped") && (
          <HandoverCodeBuyer
            orderId={suivi.order_id}
            labels={{
              cta: t(lg, "hc.buyer.cta"), title: t(lg, "hc.buyer.title"), warn: t(lg, "hc.buyer.warn"),
              hint: t(lg, "hc.buyer.hint"), hide: t(lg, "hc.buyer.hide"), error: t(lg, "hc.buyer.error"),
              network: t(lg, "error.network"),
            }}
          />
        )}
        {/* Les deux gestes n'existent QU'À l'état `shipped` — et le second doit
            exister AVANT l'échéance : sans lui, la seule protection de
            l'acheteur serait de ne rien faire, or ne rien faire est le geste
            qui paie le vendeur. */}
        {suivi.status === "shipped" && (
          <div className="flex flex-col items-end gap-2">
            <FulfillmentAction
              orderId={suivi.order_id}
              variante="received"
              labels={{
                cta: t(lg, "ship.received.cta"),
                erreur: t(lg, "ship.error.generic"),
                reseau: t(lg, "error.network"),
              }}
            />
            <FulfillmentAction
              orderId={suivi.order_id}
              variante="notReceived"
              labels={{
                cta: t(lg, "ship.notreceived.cta"),
                placeholder: t(lg, "ship.notreceived.ph"),
                erreur: t(lg, "ship.error.generic"),
                reseau: t(lg, "error.network"),
              }}
            />
          </div>
        )}
      </div>
    );
  }

  return (
    <Shell>
      <nav aria-label={t(lang, "purchases.views")} className="mt-8 flex flex-wrap gap-2">
        {PURCHASE_VIEWS.map((v) => <Link key={v} href={purchaseHref(v)} aria-current={v === view ? "page" : undefined}
          className={`inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-semibold ${v === view ? "border-brand bg-brand text-on-brand" : "border-line text-mist hover:text-cloud"}`}>
          {t(lang, purchaseViewKeys[v])}
        </Link>)}
      </nav>
      {view === "numerique" && <p className="mt-4 text-sm text-mist">{t(lang, "purchases.library.hint")}</p>}
      {orders.length === 0 ? (
        <EtatVide className="mt-6" titre={t(lang, page > 1 ? "purchases.page.empty" : "purchases.empty")}>
          <Link href={page > 1 ? purchaseHref(view) : "/catalogue"} className="bouton bouton-primaire mt-5">
            {t(lang, page > 1 ? "purchases.first" : "purchases.empty.cta")}
          </Link>
        </EtatVide>
      ) : (
        <ul className="mt-6 space-y-4">
          {orders.map((o) => {
            const confirmed = purchaseIsConfirmed(o.status);
            const etape = etapeAchat(o.status, suivis.get(o.id)?.status);
            const offre = confirmed && o.product ? suite?.racheter.get(o.product.id) : undefined;
            return <li key={o.id} className="rounded-xl border border-line bg-surface/60 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3 text-xs text-mist">
                <span>{new Date(o.created_at).toLocaleDateString(lang === "ht" ? "fr-HT" : lang)} · <span className="numeric select-all">{o.order_ref || o.id}</span></span>
                <span className={`rounded-full border border-line px-3 py-1 font-semibold ${confirmed ? "text-success-text" : "text-mist"}`}>{t(lang, purchaseStatusKey(o.status))}</span>
              </div>
              <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:justify-between">
                <div className="min-w-0">
                  <p className="break-words font-semibold">{o.product?.title ?? t(lang, "purchases.product.unavailable")}</p>
                  <p className="numeric mt-2 text-sm text-mist">{formatHTG(o.amount_htg)}</p>
                  {o.product && <Link href={`/produit/${o.product.slug}#contacter-vendeur`} className="mt-2 inline-flex min-h-11 items-center text-sm underline">{t(lang, "purchases.product.open")}</Link>}
                  {offre && <div className="mt-2 flex flex-wrap items-center gap-2">
                    <Link prefetch={false} href={`/produit/${encodeURIComponent(offre.slug)}`} className="bouton bouton-secondaire bouton-compact">
                      {isService(offre.kind) ? decouverte.service : decouverte.repeat}
                    </Link>
                    <span className="text-sm text-mist">{decouverte.current} · <Prix montant={offre.priceHTG} /></span>
                  </div>}
                  {zoneParCommande.has(o.id) && <ZoneCommande libelle={zoneParCommande.get(o.id)!} lang={lang}/>}
                  {recipientByOrder.has(o.id) && <RecipientDetails recipient={recipientByOrder.get(o.id)!} lang={lang}/>}
                  {etape && <p className="mt-3 max-w-lg text-sm">{suiviProche[lang][etape === "check" && !recipientByOrder.has(o.id) ? "self" : etape]}</p>}
                  {recipientByOrder.has(o.id) && (confirmed || o.status === "disputed") && <PartageRemise commande={o.id} titulaire={buyerId}
                    creer={etape === "plan" || etape === "check"} c={suiviProche[lang]} />}
                  {recipientReadError && <p className="mt-2 text-xs text-mist">{t(lang, "recipient.unavailable")}</p>}
                  {o.status === "pending" && <p className="mt-2 max-w-lg text-sm text-mist">{t(lang, "purchases.pending.hint")}</p>}
                  <OrderHelp caseLabel={supportCopy(lang).helpLink} orderId={o.id} orderRef={o.order_ref || o.id} productId={o.product?.id} labels={marketplaceCopy(lang)} supportUrl={whatsappHref()} messageLabels={{ placeholder: t(lang, "msg.placeholder"), send: t(lang, "msg.send"), sending: t(lang, "msg.sending"), sent: t(lang, "msg.sent"), warn: t(lang, "msg.warn") }}/>
                  {o.status === "pending" && <div className="mt-2 flex flex-wrap items-center gap-3">
                    <OrderPaymentRecovery orderId={o.id} labels={marketplaceCopy(lang)} />
                    <Link className="inline-flex min-h-11 items-center text-sm underline" href={`/paiement/en-attente?commande=${o.id}`}>{marketplaceCopy(lang).resume}</Link>
                  </div>}
                </div>
                <div className="flex flex-col items-start gap-3 sm:items-end">
                  {confirmed && (o.product && isDownloadable(o.product.kind) ? (
                    <Link href={`/mes-achats/${o.id}`} className="bouton bouton-primaire bouton-compact">{t(lang, "studio.open")}</Link>
                  ) : suivis.has(o.id) ? blocRemise(suivis.get(o.id), lang) : remiseLabel(o.product?.kind, lang) && (
                    <span className="text-sm text-mist">{remiseLabel(o.product?.kind, lang)}</span>
                  ))}
                  {confirmed && (reviewed.has(o.id) ? (
                    <span className="text-xs text-success-text">{t(lang, "order.reviewed")}</span>
                  ) : (
                    <ReviewForm orderId={o.id} labels={{ cta: t(lang, "purchases.review"), success: t(lang, "purchases.review.success"), error: t(lang, "error.generic"), network: t(lang, "error.network"), stars: t(lang, "purchases.review.stars"), placeholder: t(lang, "purchases.review.placeholder"), submit: t(lang, "purchases.review.submit"), cancel: t(lang, "purchases.review.cancel") }} />
                  ))}
                </div>
              </div>
            </li>;
          })}
        </ul>
      )}
      {(page > 1 || hasNext) && <nav aria-label={t(lang, "purchases.pages")} className="mt-6 flex items-center justify-between gap-4">
        {page > 1 ? <Link href={purchaseHref(view, page - 1)} className="inline-flex min-h-11 items-center underline">{t(lang, "purchases.previous")}</Link> : <span />}
        <span className="text-sm text-mist">{t(lang, "purchases.page", { page: String(page) })}</span>
        {hasNext && <Link href={purchaseHref(view, page + 1)} className="inline-flex min-h-11 items-center underline">{t(lang, "purchases.next")}</Link>}
      </nav>}
      {suite && <ProductOffers offers={suite.associes} copy={offerCopy(lang)} afterPurchase />}
    </Shell>
  );
}
