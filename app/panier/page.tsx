import { ProductCommitmentDetails } from "@/components/product-commitment-details";
import { getProductCommitments } from "@/lib/product-commitments-server";
import { marketplaceCopy } from "@/lib/marketplace-copy";
import Link from "next/link";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { RemoveFromCart } from "@/components/remove-from-cart";
import { createClient } from "@/lib/supabase/server";
import { formatHTG } from "@/lib/sample-data";
import { getLang } from "@/lib/i18n-server";
import { t } from "@/lib/i18n";
import { isProductKind, isDownloadable } from "@/lib/product-kind";
import { createAdminClient } from "@/lib/supabase/admin";
import { CartPayAll, type OptionPanier } from "@/components/cart-pay-all";
import { kobaraProposable, monCashDirectProposable, paiementEnLigneProposable, stripeProposable } from "@/lib/payment-availability";
import { usdCentsFromHtg, formatUsd } from "@/lib/payment-utils";
import type { Lang } from "@/lib/i18n";
import { Prix } from "@/components/prix";
import { EtatVide } from "@/components/etat-vide";
import { Icone } from "@/components/icone";
import { PanierVisiteur } from "@/components/panier-visiteur";
import { libellesPanierVisiteur } from "@/lib/panier-visiteur-libelles";
import { isSupabaseConfigured, runTolerantOfMissingStock } from "@/lib/products";
import { estOffreEssai } from "@/lib/offre-essai";
import { recapitulatifPanier } from "@/lib/panier-recapitulatif";
import { PanierVendeurs } from "@/components/panier-vendeurs";

export const dynamic = "force-dynamic";
export const metadata = { title: "Mon panier — Zabelie", robots: { index: false, follow: false } };

/**
 * Le panier — lecture par le CLIENT DE SESSION, la RLS de 0058 fait le tri.
 *
 * Les prix affichés sont LUS EN BASE à l'instant du rendu, jamais stockés au
 * panier (règle dure n°3). Le total est indicatif : le montant qui fera foi
 * sera celui que le serveur recalculera au paiement groupé (docs/27 §3).
 *
 * Tant que `confirm_group_payment` n'existe pas, la page le DIT (cart.note)
 * et chaque article renvoie à sa page pour payer — un panier honnête vaut
 * mieux qu'un bouton « payer tout » qui n'a pas encore son chemin d'argent.
 */
export default async function PanierPage() {
  const lang = await getLang();
  const supabase = isSupabaseConfigured() ? await createClient() : null;
  const user = supabase ? (await supabase.auth.getUser()).data.user : null;
  const texte = libellesPanierVisiteur(lang);
  const ouvert = paiementEnLigneProposable();

  if (!user || !supabase) {
    return (
      <Coquille titre={t(lang, "cart.title")}>
        <PanierVisiteur texte={texte} ouvert={ouvert}>
          <p className="mt-4 text-sm text-mist">{texte.libre} {t(lang, "cart.login.b")}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href={`/connexion?next=${encodeURIComponent("/panier")}`} className="bouton bouton-primaire bouton-compact">
              {t(lang, "nav.login")}
            </Link>
            <Link href="/catalogue" className="bouton bouton-secondaire bouton-compact">{texte.poursuivre}</Link>
          </div>
        </PanierVisiteur>
      </Coquille>
    );
  }

  type Ligne = {
    product_id: string;
    product: {
      slug: string;
      title: string;
      price_htg: number;
      seller_id: string;
      in_stock?: boolean;
      /* ⚠️ `kind` ÉTAIT DÉJÀ SÉLECTIONNÉ (la requête ci-dessus le demande) et
       * ce type l'omettait : la donnée arrivait et se perdait. Le groupement
       * ci-dessous ne coûte donc aucune requête de plus. */
      kind: string;
      creator: { display_name: string | null } | null;
    } | null;
  };
  const { data: lignes, error } = await runTolerantOfMissingStock<Ligne[]>(avecStock => supabase
    .from("zabelie_cart_items")
    .select(
      `product_id, added_at, product:products(slug, title, price_htg, kind, seller_id, ${avecStock ? "in_stock," : ""} creator:profiles!products_seller_id_fkey(display_name))`
    )
    .order("added_at", { ascending: false })
    .overrideTypes<Ligne[], { merge: false }>());
  const panier = lignes ?? [];
  const items = panier.filter(l => l.product && l.product.in_stock !== false && !estOffreEssai(l.product.slug));
  const indisponibles = panier.filter(l => !items.includes(l));
  const recap = recapitulatifPanier(items.map(l => ({
    id: l.product_id, creatorId: l.product!.seller_id, creator: l.product!.creator?.display_name ?? "", priceHTG: l.product!.price_htg,
  })));
  const { total } = recap;

  /* ── GROUPEMENT PAR MODE DE REMISE ────────────────────────────────────────
   *
   * Question laissée ouverte le 2026-08-27 : où mettre « le vendeur n'est payé
   * qu'après la remise » sur un panier qui mélange les types ? Par ligne, c'est
   * du bruit ; en bas de page, c'est FAUX pour les fichiers, dont la livraison
   * est immédiate.
   *
   * La réponse n'est pas à inventer — c'est la convention des places de marché
   * qui vendent physique ET numérique : **grouper par mode de remise, et
   * énoncer la garantie UNE fois, au niveau où elle est vraie.** Les unes
   * séparent les envois des articles numériques et affichent la garantie au
   * niveau de la commande ; d'autres groupent par boutique et l'affichent une fois.
   *
   * Ici deux groupes suffisent, parce qu'il n'y a que deux mondes :
   *   • à télécharger      → livraison immédiate, aucun escrow à annoncer
   *   • à remettre         → le vendeur doit agir, et l'escrow protège
   *
   * ⚠️ Et s'il n'y a QU'UN groupe, aucun en-tête n'est affiché. Un titre de
   * section au-dessus d'une seule section est du bruit — c'est aussi ce que
   * font les géants : personne n'écrit « Envoi 1 sur 1 ». */
  const aTelecharger = items.filter(
    (l) => isProductKind(l.product!.kind) && isDownloadable(l.product!.kind, l.product_id)
  );
  const aRemettre = items.filter((l) => !aTelecharger.includes(l));
  const commitments = await getProductCommitments(aRemettre.map(l => l.product_id));
  const libelles = marketplaceCopy(lang);
  const trustLabels = ouvert && total > 0 ? libelles : { ...libelles, checkPay: texte.voir };
  const groupes = [
    { cle: "cart.group.download" as const, lignes: aTelecharger, escrow: false },
    { cle: "cart.group.handover" as const, lignes: aRemettre, escrow: true },
  ].filter((g) => g.lignes.length > 0);
  const montrerEntetes = groupes.length > 1;

  /* PAIEMENT GROUPÉ (0128) — derrière le drapeau EN BASE, lu à chaque rendu.
   * Fermé si la table est illisible (migration absente, incident) : le
   * panier retombe alors exactement sur le paiement article par article. */
  const config = items.length > 1 && !indisponibles.length ? await lirePanierConfig() : null;
  const payerTout =
    config !== null &&
    items.length <= config.max_articles &&
    items.every((l) => (l.product?.price_htg ?? 0) > 0);
  const optionsGroupe = payerTout
    ? optionsPanier(lang, total, items.map((l) => l.product!.price_htg))
    : [];
  /* Un article : son « Vérifier et payer » est la seule action d'achat, donc
     l'action principale. Deux et plus : chaque ligne passe au contour, faute de
     quoi le panier montrait un bouton orange par article (audit Phase 0). Le
     paiement groupé, quand il s'ouvre, n'existe qu'à partir de deux articles. */
  const unSeulAchat = items.length === 1;

  return (
    <Coquille titre={t(lang, "cart.title")}>
      {error && (
        // 0058 pas encore appliquée, ou incident : l'erreur se DIT, ne se
        // déguise pas en panier vide — un panier qui a « perdu » ses articles
        // est la pire chose qu'une boutique puisse montrer.
        <p className="mt-4 text-sm text-danger-text">{t(lang, "error.generic")}</p>
      )}
      {!error && (
        <PanierVisiteur key={user.id} compte={user.id} presents={items.map(l => l.product_id)} texte={texte} ouvert={ouvert}>
          {panier.length === 0 && (
            <EtatVide className="mt-6" titre={t(lang, "cart.empty")}>
              <Link
                href="/catalogue"
                className="bouton bouton-primaire mt-5"
              >
                {t(lang, "nav.catalog")}
              </Link>
            </EtatVide>
          )}
        </PanierVisiteur>
      )}
      {!error && indisponibles.length > 0 && (
        <ul className="mt-4 divide-y divide-line">
          {indisponibles.map(l => (
            <li key={l.product_id} className="flex flex-wrap items-center justify-between gap-2 py-2">
              <p className="text-sm wrap-anywhere">
                {l.product?.title} {l.product && estOffreEssai(l.product.slug) ? texte.essai : texte.indisponible}
              </p>
              <RemoveFromCart productId={l.product_id} label={t(lang, "cart.remove")} />
            </li>
          ))}
        </ul>
      )}
      {!error && items.length > 0 && (
        <>
          {!ouvert && total > 0 && <p className="mt-4 text-sm font-semibold">{texte.ferme}</p>}
          {groupes.map((g) => (
            <section key={g.cle} className="mt-6">
              {montrerEntetes && (
                <h2 className="mb-2 text-mist titre-bloc">
                  {t(lang, g.cle)}
                </h2>
              )}
              {/* Remise non renseignée : dite UNE fois pour le groupe, au lieu du
                  même bloc sous chaque article (audit Phase 0, pastille 2). Les
                  produits qui ont déclaré leur remise gardent leur bloc. */}
              {g.escrow && g.lignes.some((l) => !commitments?.get(l.product_id)) && (
                <p className="mb-2 text-sm text-mist">{trustLabels.missing}</p>
              )}
              {/* L'escrow, énoncé UNE fois, sur le groupe où il est vrai. */}
              {g.escrow && (
                <p className="mb-2 flex items-start gap-2 text-xs text-mist">
                  <Icone taille={16} className="mt-0.5 stroke-success">
                    <path d="M4 8h16v11H4zM8 8V6a4 4 0 018 0v2" />
                  </Icone>
                  {t(lang, "trust.2.b")}
                </p>
              )}
              <ul className="divide-y divide-line rounded-xl border border-line bg-surface/40">
                {g.lignes.map((l) => (
                  <li
                    key={l.product_id}
                    className="flex flex-wrap items-center gap-x-4 gap-y-3 p-4"
                  >
                    <div className="min-w-0 flex-1 basis-full sm:basis-auto">
                      <Link
                        href={`/produit/${l.product!.slug}`}
                        className="-my-3 inline-flex min-h-11 items-center font-semibold text-cloud transition hover:text-accent"
                      >
                        {l.product!.title}
                      </Link>
                      {l.product!.creator?.display_name && (
                        <p className="text-xs text-mist">
                          {t(lang, "product.by")} {l.product!.creator.display_name}
                        </p>
                      )}
                    </div>
                    <Prix montant={l.product!.price_htg} className="shrink-0" />
                    {/* UN seul CTA principal par écran (brief Phase 2.1, V-28 A18) :
                        orange s'il est la seule action d'achat de la page, à
                        contour dès qu'il y en a plusieurs, ou que le paiement
                        groupé porte l'action principale. */}
                    <Link href={`/produit/${l.product!.slug}`} className={`bouton ${unSeulAchat ? "bouton-primaire" : "bouton-secondaire"} bouton-compact`}>{trustLabels.checkPay}</Link>
                    {g.escrow && (commitments?.get(l.product_id)
                      ? <div className="basis-full"><ProductCommitmentDetails value={commitments.get(l.product_id)} labels={trustLabels} locale={lang === "ht" ? "fr-HT" : lang} href={`/produit/${l.product!.slug}#contacter-vendeur`}/></div>
                      : <a href={`/produit/${l.product!.slug}#contacter-vendeur`} className="bouton bouton-texte bouton-compact basis-full justify-start">{trustLabels.ask}</a>)}
                    <RemoveFromCart
                      productId={l.product_id}
                      label={t(lang, "cart.remove")}
                    />
                  </li>
                ))}
              </ul>
            </section>
          ))}
          <div className="mt-4 space-y-2 rounded-xl border border-line bg-surface/40 px-4 py-3">
            <div className="flex flex-wrap items-center justify-between gap-x-2">
              <span className="text-sm font-semibold">{texte.sousTotal} · {recap.nombre} {recap.nombre === 1 ? texte.article : texte.articles}</span>
              <Prix montant={total} className="text-xl" />
            </div>
            <PanierVendeurs recap={recap} texte={texte} />
          </div>
          {payerTout && optionsGroupe.length > 0 ? (
            <>
              <CartPayAll
                options={optionsGroupe}
                labels={{
                  title: t(lang, "cart.pay.all.title"),
                  note: t(lang, "cart.pay.all.note", { n: String(items.length) }),
                  coupon: t(lang, "cart.pay.all.coupon"),
                  loading: t(lang, "cart.pay.all.loading"),
                  error: t(lang, "cart.pay.all.error"),
                  age: t(lang, "cart.pay.all.age"),
                }}
              />
              <p className="mt-3 text-center text-xs text-mist">{t(lang, "cart.note.group")}</p>
            </>
          ) : (
            ouvert && total > 0 && <p className="mt-3 text-center text-xs text-mist">{t(lang, "cart.note")}</p>
          )}
        </>
      )}
    </Coquille>
  );
}

async function lirePanierConfig(): Promise<{ max_articles: number } | null> {
  try {
    const admin = createAdminClient();
    // Même question que la route : la base décide (0128).
    const [{ data: ouvert, error: e1 }, { data, error: e2 }] = await Promise.all([
      admin.rpc("zabelie_panier_groupe_ouvert"),
      admin.from("zabelie_panier_config").select("max_articles").maybeSingle(),
    ]);
    if (e1 || e2 || !data || ouvert !== true) return null;
    return { max_articles: data.max_articles };
  } catch {
    return null;
  }
}

/** Les rails du paiement groupé, dans l'ordre de la fiche produit. Zelle n'y
 *  est pas : semi-manuel, il ne sait pas confirmer un groupe (bientôt). */
function optionsPanier(lang: Lang, total: number, prix: number[]): OptionPanier[] {
  const price = formatHTG(total);
  // Même garde que la fiche et que les deux routes de paiement (P0-2).
  const options: OptionPanier[] = [];
  if (monCashDirectProposable()) options.push({ rail: "moncash", label: t(lang, "product.pay", { price }) });
  if (kobaraProposable()) {
    options.push({ rail: "kobara", kobaraProvider: "natcash", label: t(lang, "product.pay.natcash", { price }) });
    if (process.env.KOBARA_MONCASH?.trim() === "true") {
      options.push({ rail: "kobara", kobaraProvider: "moncash", label: t(lang, "product.pay.kobara.moncash", { price }) });
    }
  }
  const rate = Number(process.env.USD_HTG_RATE);
  if (stripeProposable() && Number.isFinite(rate) && rate > 0) {
    // La somme des montants USD PAR ARTICLE : c'est ce que le serveur scelle.
    const usd = formatUsd(prix.reduce((n, p) => n + usdCentsFromHtg(p, rate), 0));
    options.push({ rail: "stripe", label: t(lang, "product.pay.stripe", { usd }) });
  }
  return options;
}

function Coquille({ titre, children }: { titre: string; children: React.ReactNode }) {
  return (
    <div className="bg-grain min-h-dvh">
      <SiteNav />
      <main id="main" className="mx-auto max-w-3xl px-5 py-16">
        <h1>{titre}</h1>
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
