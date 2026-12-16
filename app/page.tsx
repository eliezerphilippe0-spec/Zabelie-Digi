import { readSellerPricing } from "@/lib/seller-pricing-server";
import { createClient as pricingClient } from "@/lib/supabase/server";
import { headers } from "next/headers";
import { MarketplaceStatus } from "@/components/marketplace-status";
import { MarketplaceUniverses } from "@/components/marketplace-universes";
import Link from "next/link";
import Image from "next/image";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { HomeFeatured } from "@/components/home-featured";
import { HomeDestination } from "@/components/home-destination";
import { HomeRecent } from "@/components/home-recent";
import { apercus } from "@/lib/decouvertes";
import { decouverteCopy } from "@/lib/decouvertes-copy";
import { libellesAlertes } from "@/lib/alertes-achat-libelles";
import { HOME_COPY } from "@/lib/home-copy";
import { SHOPPING_COPY } from "@/lib/shopping-ai-copy";
import { marketplaceCopy } from "@/lib/marketplace-copy";
import { guideHref } from "@/lib/buying-guides";
import { getZonesActives } from "@/lib/zones";
import { getMenuRayons } from "@/lib/taxonomy";
import { destinationsAccueil } from "@/lib/home-destinations";
import { chargerSelection, selonFraicheur, varierVendeurs } from "@/lib/home-sourcing";
import { getProductCommitments } from "@/lib/product-commitments-server";
import { estOffreEssai } from "@/lib/offre-essai";
import "./home-discovery.css";
import "./home-vivant.css";
import { HomeChantier, HomeLittoral, HomeVitrine } from "@/components/home-vivant";
import { Icone } from "@/components/icone";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { ProductCard } from "@/components/product-card";
import { TrustBar } from "@/components/trust-bar";
import { getPublishedProducts, isSupabaseConfigured, type ProductView } from "@/lib/products";
import { createAdminClient } from "@/lib/supabase/admin";
import { getLang } from "@/lib/i18n-server";
import { metaPage } from "@/lib/meta-page";
import { t, tn, LANGS } from "@/lib/i18n";
import { PROFILS_SOCIAUX } from "@/lib/brand";
import { IDENTITE } from "@/lib/policy-privacy";
import { isDownloadable, isService } from "@/lib/product-kind";
import type { ProductCardLabels } from "@/components/product-card";
import { siteUrl } from "@/lib/site-url";
import { allocateHomeRows, catalogueDemarre, classesRangee, preuveVendeurs, rangeeRubriquesVisible, rangeeVisible, SEUIL_VENDEURS, titreSelection, vendeursAffichables } from "@/lib/home-sections";
import { TitreAccent } from "@/components/titre-accent";
import { offresFlashVitrine, type FlashVitrine } from "@/lib/flash";
import { VentesFlash } from "@/components/ventes-flash";

export const dynamic = "force-dynamic";

// Canonique et hreflang RÉELS depuis que la langue a son URL (`/ht`, `/fr` —
// lib/langue-url.ts). Avant, la langue ne vivait que dans un cookie et un
// hreflang aurait pointé quatre fois sur la même adresse : un signal faux.
export async function generateMetadata() {
  return metaPage("/", await getLang(), "accueil");
}

/**
 * PHOTO DE LA BANNIÈRE — fournie par le porteur, jamais générée (brief §8.8).
 * Le paysage dessiné sur le fond de marque laisse la place à cette photo.
 * Spécification à fournir :
 * JPEG/WebP 1600 × 900, ≤ 120 Ko, sujet dans le tiers médian, sans texte
 * incrusté (`docs/home-premium/PLAN.md` §7). Vérifié au rendu, pas au build :
 * la photo peut arriver sans redéploiement de code.
 */
const HERO_IMAGE = "/brand/hero-accueil.jpg";
function heroImageDisponible(): boolean {
  return existsSync(join(process.cwd(), "public", HERO_IMAGE));
}

/**
 * Rangée de produits — RÈGLE DES SEUILS (lib/home-sections, brief §4.3).
 * La sélection principale montre chaque offre disponible. Les rangées
 * secondaires gardent leur seuil ; entre 4 et 5, leur section est
 * masquée au-delà de `lg` ; jamais un titre au-dessus du néant.
 * Grille : 2 colonnes mobile, 4 tablette, 6 desktop, gouttière 12 px (§4.4).
 */
function HomeRow({
  id,
  title,
  more,
  href = "/catalogue",
  items,
  cardLabels,
  primary = false,
  premiereImage = false,
  subtitle,
  guide,
  discovery,
}: {
  id?: string;
  title: string;
  more: string;
  href?: string;
  items: ProductView[];
  cardLabels: ProductCardLabels;
  primary?: boolean;
  premiereImage?: boolean;
  subtitle?: string;
  guide?: string;
  discovery: boolean;
}) {
  if (!rangeeVisible(items.length, primary)) return null;
  return (
    <section id={id} className={`mx-auto max-w-6xl px-5 ${primary ? "pt-6" : "pt-10 md:pt-12"} ${classesRangee(items.length, primary)}`} data-home-selection={primary || undefined} data-count={items.length}>
      <div className="flex items-baseline justify-between gap-4">
        <div>
          <h2>{title}</h2>
          {subtitle && !guide && <p className="mt-2 text-sm text-mist">{subtitle}</p>}
        </div>
        <Link href={href} className="bouton bouton-texte bouton-compact -my-3 shrink-0">
          {more}
        </Link>
      </div>
      <div className={`mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 ${primary && items.length < 4 ? "lg:max-w-3xl" : "md:grid-cols-4 lg:grid-cols-6"}`}>
        {items.map((p) => (
          <ProductCard discovery={discovery} key={p.slug} product={p} labels={cardLabels}
            priority={premiereImage && p === items[0]} decoding="sync" single={primary && items.length === 1} />
        ))}
      </div>
      {subtitle && guide && <div className="home-sell mt-3 flex flex-wrap items-center gap-x-3 text-sm text-mist">
        <Icone taille={24}><path d="M4 4h16v13H9l-5 4ZM8 9h8m-8 4h5" /></Icone>
        <p>{subtitle}</p>
        <Link href="/aide#comment" className="inline-flex min-h-11 items-center font-semibold text-cloud underline underline-offset-4">{guide}</Link>
      </div>}
    </section>
  );
}

/**
 * Produits ayant AU MOINS UNE commande PAYÉE — la seule vente qui compte pour
 * « Meilleurs vendeurs » (brief §4.3). `sales_count` est un compteur
 * applicatif ; une commande `paid` est un paiement confirmé serveur à serveur.
 * Lecture seule, bornée, silencieuse en cas d'erreur (la section s'efface).
 */
async function produitsAvecVentePayee(): Promise<Map<string, number>> {
  const compte = new Map<string, number>();
  if (!isSupabaseConfigured()) return compte;
  try {
    const admin = createAdminClient();
    const { data, error, count } = await admin.from("orders")
      .select("product_id, buyer:profiles!orders_buyer_id_fkey!inner(is_test), payments!payments_order_id_fkey!inner(status)", { count: "exact" })
      .in("status", ["paid", "delivered"]).eq("buyer.is_test", false).eq("payments.status", "confirmed")
      .eq("zabelie_payment_is_live", true).gt("amount_htg", 0).limit(5000);
    // Do not turn an incomplete response into exact public counts.
    if (error || !data || count === null || count !== data.length) return compte;
    for (const o of data ?? []) compte.set(o.product_id, (compte.get(o.product_id) ?? 0) + 1);
  } catch {
    /* section masquée */
  }
  return compte;
}

/**
 * Ventes flash vivantes parmi les produits affichés (0080, lecture publique).
 * Silencieuse en cas d'erreur : la section s'efface, l'accueil reste.
 */
async function ventesFlashAccueil(products: ProductView[]): Promise<FlashVitrine[]> {
  if (!isSupabaseConfigured() || products.length === 0) return [];
  try {
    return await offresFlashVitrine(await pricingClient(), createAdminClient(), products.map((p) => p.id));
  } catch {
    return [];
  }
}

export default async function HomePage() {
  // L'accueil part en HTML complet. Charger en parallèle le menu que SiteNav
  // relira dans le cache React de cette requête, le barème et les offres.
  const langue = getLang();
  const [catalogue, lang, zones, discovery] = await Promise.all([
    // getPublishedProducts lève en cas d'erreur Supabase (BL-116) ; l'accueil
    // distingue une panne du catalogue réellement vide.
    getPublishedProducts().then(lot => chargerSelection(lot, vendeur => getPublishedProducts(undefined, vendeur))).catch(() => {
      console.warn("[accueil] catalogue indisponible");
      return null;
    }),
    langue,
    isSupabaseConfigured() ? getZonesActives().catch(() => []) : [],
    isSupabaseConfigured() ? pricingClient().then(readSellerPricing).then(Boolean) : false,
    langue.then(getMenuRayons),
  ]);

  const navigation = <HomeDestination zones={destinationsAccueil(zones, lang)}
    commune={t(lang, "zone.level.komin")}
    catalogue={t(lang, "hero.s1.cta")} labels={HOME_COPY[lang]} guide={guideHref(lang, "acheter-pour-un-proche")} />;
  const offline = marketplaceCopy(lang);
  const decouverte = decouverteCopy(lang);
  const reelles = catalogue?.filter(p => !estOffreEssai(p.slug)) ?? [];
  const products = reelles.length ? reelles : catalogue ?? [];
  // Le classement ne peut pas s'afficher en dessous du seuil de vendeurs,
  // même si chaque vendeur a réalisé une vente. Éviter alors cette lecture.
  const nbVendeurs = new Set(products.map(p => p.creatorId).filter(Boolean)).size;
  const [flash, conditions, ventesPayees] = await Promise.all([
    ventesFlashAccueil(reelles),
    reelles.length > 1 ? getProductCommitments(reelles.filter(p => !isDownloadable(p.kind)).map(p => p.id)) : null,
    nbVendeurs >= SEUIL_VENDEURS ? produitsAvecVentePayee() : new Map<string, number>(),
  ]);
  const vitrine = selonFraicheur(products, conditions);
  const categories = [...new Set(products.map((p) => p.category).filter(Boolean))].slice(0, 6);
  // A single offer stays in the main grid; the hero never repeats it.
  const featured = products.length > 1 ? vitrine[0] : undefined;

  const cardLabels: ProductCardLabels = {
    kindFile: t(lang, "card.kind.file"),
    kindService: t(lang, "card.kind.service"),
    kindPhysical: t(lang, "card.kind.physical"),
    by: t(lang, "product.by"),
    sales: t(lang, "product.sales"),
    salesOne: t(lang, "product.sales.one"),
    lang,
    titleFallback: t(lang, "card.title.fallback"),
    photoMissing: t(lang, "home.photo.missing"),
    detail: HOME_COPY[lang].offer,
  };

  // Diversifier la sélection principale sans changer l’ordre des nouveautés.
  const choix = varierVendeurs(vitrine.filter(p => p.id !== featured?.id), featured?.creatorId);
  const { principaux, newest, fichiers, services, free } = allocateHomeRows([
    { key: "principaux", items: choix, limit: 12, primary: true },
    { key: "newest", items: products, limit: 6 },
    { key: "fichiers", items: products.filter((p) => isDownloadable(p.kind)), limit: 6 },
    { key: "services", items: products.filter((p) => isService(p.kind, p.id)), limit: 6 },
    { key: "free", items: products.filter((p) => p.priceHTG === 0), limit: 6 },
  ], featured ? [featured.id] : []);

  const sellerMap = new Map<
    string,
    { name: string; id: string | null; ventesPayees: number; rSum: number; rN: number }
  >();
  for (const p of products) {
    if (!p.creatorId) continue;
    const s = sellerMap.get(p.creatorId) ?? { name: p.creator, id: p.creatorId, ventesPayees: 0, rSum: 0, rN: 0 };
    s.ventesPayees += ventesPayees.get(p.id) ?? 0;
    if (p.ratingAvg !== null) {
      s.rSum += p.ratingAvg * p.ratingCount;
      s.rN += p.ratingCount;
    }
    sellerMap.set(p.creatorId, s);
  }
  const preuve = preuveVendeurs(sellerMap.size);
  const sellers = vendeursAffichables([...sellerMap.values()])
    .sort((a, b) => b.ventesPayees - a.ventesPayees)
    .slice(0, 4)
    .map((s) => ({ ...s, rating: s.rN > 0 ? Math.round((s.rSum / s.rN) * 10) / 10 : null }));

  const heroImage = heroImageDisponible();
  const opening = catalogue !== null && products.length === 0;
  // 1 à 3 offres publiques : la sélection dit que le catalogue démarre.
  const demarre = catalogueDemarre(products.length);

  // JSON-LD : Organization + WebSite avec SearchAction (sitelinks searchbox).
  // L'Organization dit aux moteurs et aux assistants IA ce qu'est Zabelie, où
  // et dans quelles langues : rien d'autre que ce que le site affiche déjà.
  // `sameAs` reste absent tant que PROFILS_SOCIAUX est vide (lib/brand.ts).
  const organisation = `${siteUrl()}/#organisation`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": organisation,
        name: "Zabelie",
        url: siteUrl(),
        logo: `${siteUrl()}/icon.svg`,
        description: t(lang, "meta.accueil.description"),
        areaServed: { "@type": "Country", name: "Haiti" },
        knowsLanguage: [...LANGS],
        ...(IDENTITE.email
          ? { contactPoint: { "@type": "ContactPoint", contactType: "customer support", email: IDENTITE.email, availableLanguage: [...LANGS] } }
          : {}),
        ...(PROFILS_SOCIAUX.length ? { sameAs: [...PROFILS_SOCIAUX] } : {}),
      },
      {
        "@type": "WebSite",
        name: "Zabelie",
        url: siteUrl(),
        inLanguage: lang,
        publisher: { "@id": organisation },
        potentialAction: {
          "@type": "SearchAction",
          target: `${siteUrl()}/catalogue?q={search_term_string}`,
          "query-input": "required name=search_term_string",
        },
      },
    ],
  };

  return (
    <div className="bg-grain home-discovery editorial-page">
      <script nonce={(await headers()).get("x-zabelie-nonce") ?? undefined} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <SiteNav offres={apercus(products, discovery)} />

      {/* `<main id="main">` : cible du lien d'évitement de l'en-tête, et le
          repère que Lighthouse réclamait (landmark-one-main) — l'accueil était
          la seule page sans lui (Phase 0, mesuré). */}
      <main id="main">
        {/* BANNIÈRE — accueil premium §4.2 : UNE bannière, le h1 DEDANS, une
            phrase (≤ 8 mots), un seul CTA orange. Plus de titre séparé, plus de
            carrousel : le premier écran appartient aux produits. Le visuel de
            marque reste facultatif. */}
        <section className="home-premier-ecran mx-auto max-w-6xl px-5 pt-3 home-intro">
          <div
            data-has-featured={Boolean(featured)}
            className={`home-hero relative overflow-hidden rounded-card ${opening ? "launch-hero" : "bg-chrome text-on-chrome"}`}
            style={opening || heroImage ? undefined : { backgroundImage: "var(--brand-gradient)" }}
          >
            {heroImage && !opening && (
              <Image
                src={HERO_IMAGE}
                alt=""
                fill
                priority
                sizes="(min-width: 1152px) 1152px, 100vw"
                className="object-cover"
              />
            )}
            {heroImage && !opening && <div className="absolute inset-0 bg-chrome/50" aria-hidden="true" />}
            {!heroImage && !opening && <HomeLittoral />}
            <div className="home-hero-copy relative">
              <p className="home-kicker">{t(lang, "home.kicker")}</p>
              <h1 className="home-headline max-w-xl">
                <TitreAccent texte={t(lang, opening ? "launch.title" : "hero.s1.t")} accent={t(lang, opening ? "launch.title.accent" : "hero.s1.t.accent")} />
              </h1>
              <p className="text-on-chrome/90">
                {t(lang, opening ? "launch.body" : "hero.s1.b")}
              </p>
              {opening && <div className="launch-actions">
                <Link href="/vendre" className="bouton bouton-primaire bouton-grand">
                  {t(lang, "launch.cta")}<span aria-hidden="true">↗</span>
                </Link>
                <Link href="/catalogue" className="editorial-link">{t(lang, "hero.s1.cta")}<span aria-hidden="true">→</span></Link>
              </div>}
              {opening && <p className="launch-note">{t(lang, "launch.note")}</p>}
              {/* Preuve sociale (V-27 A15) : un chiffre réel, absent sous le seuil. */}
              {!opening && preuve !== null && <p className="home-preuve">{t(lang, "home.proof.sellers", { n: String(preuve) })}</p>}
            </div>
            {/* Moitié droite de la bannière de LANCEMENT : un décor, pas une offre
                (V-22, remplace V-21 §2 jusqu'à une vraie photo de vendeur·se). */}
            {opening && <HomeVitrine />}
          </div>
          {featured && <HomeFeatured lang={lang} product={featured} discovery={discovery} label={t(lang, "home.featured")} cta={t(lang, "home.product.cta")} missing={t(lang, "home.photo.missing")} fallback={t(lang, "card.title.fallback")} />}
          {!opening && navigation}
        </section>

        {/* CONFIANCE — quatre repères tenus, une ligne (§4.5). Audit du
            2026-10-17 : la PROMESSE vient avant la limite. Le premier repère
            est la garantie de séquestre (`trust.2.b`, déjà tenue sur la fiche,
            le panier et le succès) au lieu de « Paiement expliqué », et ce
            bloc remonte dans le premier écran à la place de l'état des
            paiements, qui le suit, en une ligne. */}
        <div className="home-premier-ecran">
          <TrustBar
            compact
            items={[
              { t: t(lang, "trust.2.b"), icone: "bouclier" },
              { t: t(lang, "trust.c2"), icone: "coffre" },
              { t: t(lang, "trust.c3"), icone: "gourde" },
              { t: t(lang, "trust.c4"), icone: "message" },
            ]}
          />
        </div>
        <MarketplaceStatus lang={lang} />

        {/* Une seule rubrique : sa pastille mènerait au même contenu que « Tout
            voir ». Sur mobile, le catalogue reste à portée par le bouton de la
            bannière, « Tout voir » et la barre du bas (« Rayons »). */}
        {rangeeRubriquesVisible(categories.length) && (
          <nav className="home-discovery-nav mx-auto max-w-6xl px-5" aria-label={t(lang, "home.explore")}>
            <span className="home-eyebrow">{t(lang, "home.explore")}</span>
            <div className="home-category-links">
              {categories.map((category) => <Link key={category} href={`/catalogue?cat=${encodeURIComponent(category)}`}>{category}<span aria-hidden="true">↗</span></Link>)}
            </div>
          </nav>
        )}
        {opening && <div className="mx-auto max-w-6xl px-5 pt-6">{navigation}</div>}
        {products.length === 0 && <MarketplaceUniverses lang={lang} />}
        {products.length === 0 && (
          <section className="home-catalogue-state mx-auto max-w-6xl px-5 py-8" aria-live="polite">
            {/* Le dessin « boutique en préparation » dit que le catalogue est VIDE :
                sur une erreur de chargement (catalogue === null), il mentirait. */}
            {catalogue !== null && <HomeChantier />}
            <div className="home-chantier-copy">
            <h2>{t(lang, catalogue === null ? "home.error.title" : "home.empty.title")}</h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-mist">{t(lang, catalogue === null ? "home.error.body" : "home.empty.body")}</p>
            <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
              <Link href={catalogue === null ? "/" : "/aide#comment"} className="bouton bouton-texte bouton-compact">{t(lang, catalogue === null ? "home.retry" : "home.support.cta")}</Link>
              {catalogue !== null && <Link href="/vendre" className="bouton bouton-secondaire bouton-compact">{t(lang, "home.cta.sell")}</Link>}
            </div>
            </div>
          </section>
        )}

        {/* PRODUITS — la première rangée doit commencer dans le premier écran
            (A1). Sur MOBILE, `.home-premier-ecran` la remonte juste sous la
            bannière, avant la confiance et « Eksplore òf yo » (home-discovery.css) :
            mesuré le 2026-09-26, elle commençait à y = 1 055 en 375 × 812. L'ORDRE
            DU DOCUMENT ne change pas — lecteurs d'écran et ordinateur gardent
            bannière → confiance → produits (tests/home-premium-structure S8). */}
        {/* VENTES FLASH : la rangée n'existe que si
            un vendeur a une offre vivante ; sur mobile, elle suit la
            première rangée (elle n'est pas dans le premier écran remonté). */}
        <VentesFlash lang={lang} offres={flash} produits={products} discovery={discovery} />
        {principaux.length > 0 && (
          <div className="home-premier-ecran">
            <HomeRow primary title={t(lang, titreSelection(principaux))} premiereImage={!featured?.coverUrl} discovery={discovery} subtitle={t(lang, demarre ? "home.selection.opening" : "home.selection.sub")} guide={demarre ? t(lang, "home.how.buy") : undefined} more={t(lang, "home.all")} items={principaux} cardLabels={cardLabels} />
          </div>
        )}
        {newest.length > 0 && (
          <HomeRow discovery={discovery} title={t(lang, "sec.new")} href="/catalogue?tri=recent" more={t(lang, "home.all")} items={newest} cardLabels={cardLabels} />
        )}
        {fichiers.length > 0 && (
          <HomeRow discovery={discovery} title={t(lang, "sec.digital")} href="/catalogue?univers=numerique" more={t(lang, "home.all")} items={fichiers} cardLabels={cardLabels} />
        )}
        <section className="home-return mx-auto max-w-6xl px-5 pt-10 md:pt-12" aria-labelledby="home-return-title">
          <h2 id="home-return-title">{HOME_COPY[lang].return}</h2>
          <div className="home-shortcuts">
            <Link href="/decouvertes" prefetch={false}><Icone taille={20}><path d="M12 3l2.7 6.3L21 12l-6.3 2.7L12 21l-2.7-6.3L3 12l6.3-2.7ZM4 3v4M2 5h4" /></Icone>{decouverte.personal}<span aria-hidden="true">↗</span></Link>
            <Link href="/decouvertes?vue=saison" prefetch={false}><Icone taille={20}><path d="M4 5h16v16H4ZM8 3v4m8-4v4M4 10h16m-12 5h3m3 0h2" /></Icone>{decouverte.season}<span aria-hidden="true">↗</span></Link>
            {flash.length > 0 && <Link href="/decouvertes?vue=promos" prefetch={false}><Icone taille={20}><path d="M3 3h9l10 10-9 9L3 12ZM8 7a1 1 0 1 0 0 2 1 1 0 1 0 0-2" /></Icone>{decouverte.deals}<span aria-hidden="true">↗</span></Link>}
            <Link href="/alertes-achat" prefetch={false}><Icone taille={20}><path d="M5 10a7 7 0 0 1 14 0c0 5 2 6 2 7H3c0-1 2-2 2-7ZM10 20a2.5 2.5 0 0 0 4 0" /></Icone>{libellesAlertes(lang).titre}<span aria-hidden="true">↗</span></Link>
            <Link href="/favoris"><Icone taille={20}><path d="M12 21 4 13C-2 7 6 0 12 6c6-6 14 1 8 7Z" /></Icone>{t(lang, "collections.favorites")}<span aria-hidden="true">↗</span></Link>
            <Link href="/boutiques-suivies"><Icone taille={20}><path d="M3 10v11h18V10M2 10l2-7h16l2 7a3 3 0 0 1-5 1 3 3 0 0 1-5 0 3 3 0 0 1-5 0 3 3 0 0 1-5-1ZM9 21v-6h6v6" /></Icone>{t(lang, "collections.shops")}<span aria-hidden="true">↗</span></Link>
            <Link href="/mes-achats"><Icone taille={20}><path d="M4 7h16l1 14H3ZM8 10V7a4 4 0 0 1 8 0v3" /></Icone>{t(lang, "purchases.title")}<span aria-hidden="true">↗</span></Link>
            <Link href="/assistant"><Icone taille={20}><path d="M3 4h18v13H9l-6 4Zm5 6h.5m3.5 0h.5m3.5 0h.5" /></Icone>{SHOPPING_COPY[lang].title}<span aria-hidden="true">↗</span></Link>
          </div>
          <HomeRecent title={offline.offlineTitle} erase={offline.erase} />
        </section>
        {products.length > 0 && <MarketplaceUniverses lang={lang} offres={products} />}
        {/* Cible de « Talents » (menu compte + pied de page) : posée sur une
            balise du FLUX, avant la rangée des services, jamais en prop d'une
            rangée qui peut s'effacer. `scroll-mt-32` compense l'en-tête collant. */}
        <div id="talents" className="scroll-mt-32" aria-hidden="true" />
        {services.length > 0 && (
          <HomeRow discovery={discovery} title={t(lang, "sec.services")} href="/catalogue?univers=services" more={t(lang, "home.all")} items={services} cardLabels={cardLabels} />
        )}
        {free.length > 0 && (
          <HomeRow discovery={discovery} title={t(lang, "sec.free")} href="/catalogue?max=0" more={t(lang, "home.all")} items={free} cardLabels={cardLabels} />
        )}


        {/* MEILLEURS VENDEURS — ≥ 3 vendeurs avec ≥ 1 vente PAYÉE (§4.3). */}
        {sellers.length > 0 && (
          <section className="mx-auto max-w-6xl px-5 pt-10 md:pt-12">
            <h2>{t(lang, "sec.sellers")}</h2>
            <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-4">
              {sellers.map((s) => (
                <Link
                  key={s.id}
                  href={s.id ? `/createur/${s.id}` : "/catalogue"}
                  className="rounded-xl border border-line bg-surface p-4 transition active:scale-[0.97]"
                >
                  <span className="grid h-10 w-10 place-items-center rounded-lg bg-chrome text-base font-extrabold text-on-chrome">
                    {s.name.charAt(0)}
                  </span>
                  <p className="mt-3 truncate font-semibold">{s.name}</p>
                  <p className="mt-1 text-sm text-mist">
                    {s.rating !== null && <>★ {s.rating} · </>}
                    {s.ventesPayees} {tn(lang, s.ventesPayees, "sec.sellers.sales.one", "sec.sellers.sales")}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Les trois étapes se replient (audit du 2026-10-17) : elles restent
            dans la page — lecteurs d'écran, moteurs, `tests/accueil-etapes` —
            mais ne coûtent plus un écran entier à qui vient acheter. Le titre
            et la mention « Zabelie met en relation… » restent VISIBLES : c'est
            ce que la plateforme fait et ne fait pas, on ne le cache pas
            (e2e `parcours-physique-accueil`). */}
        <section aria-labelledby="receipt-title" className="home-receipt mx-auto max-w-6xl px-5 pt-10 md:pt-12">
          <div className="rounded-xl border border-line bg-surface p-5 sm:p-6">
            <h2 id="receipt-title">{t(lang, "home.receipt.title")}</h2>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-mist">{t(lang, "home.receipt.body")}</p>
            <details className="group mt-3">
              <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-2 text-sm font-semibold underline underline-offset-4 [&::-webkit-details-marker]:hidden">
                {t(lang, "home.receipt.steps")}<span aria-hidden="true" className="no-underline transition group-open:rotate-45">+</span>
              </summary>
            <ol className="home-steps mt-5 grid gap-4 sm:grid-cols-3">
              {[
                { title: t(lang, "home.b1.t"), body: t(lang, "home.b1.b") },
                { title: t(lang, "home.b2.t"), body: t(lang, "home.b2.b") },
                { title: t(lang, "home.b3.t"), body: t(lang, "home.b3.b") },
              ].map((step, index) => (
                <li key={step.title} className="border-t border-line pt-4">
                  <span className="home-step-num" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                  <h3 className="mt-2 text-sm font-semibold">{step.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-mist">{step.body}</p>
                </li>
              ))}
            </ol>
            {/* « Pour acheter » suit les trois étapes qu'il prolonge : laissé hors
                du repli, il restait seul sous « Voir les trois étapes + ». */}
            <Link href="/aide#comment" className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold text-cloud underline underline-offset-4">{t(lang, "home.how.buy")}</Link>
            </details>
          </div>
        </section>

        {/* VENDRE + COMMENT ÇA MARCHE — un seul bloc en fin de page (§4.2, §4.6) :
            la carte « Ouvrez votre boutique » descendue ici, et « Comment ça
            marche » réduit à deux liens vers /aide et /vendre, qui portent les
            étapes. `id="comment"` : cible des liens du menu et du pied de page. */}
        <section id="comment" className="mx-auto max-w-6xl scroll-mt-32 px-5 pb-24 pt-10 md:pt-12">
          <div className="home-final rounded-xl p-6 text-center text-on-chrome sm:p-10">
            <h2 className="mx-auto max-w-2xl">{t(lang, "rail.shop.t")}</h2>
            <p className="mx-auto mt-3 max-w-md text-sm text-on-chrome">{t(lang, "home.final.sub")}</p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/vendre"
                className="bouton bouton-primaire"
              >
                {t(lang, "home.cta.sell")}
              </Link>
              {/* Accueil vivant (V-22) : le bloc passe sur le dégradé de marque,
                  le texte suit en `on-chrome` (12,8:1 au moins sur chaque arrêt,
                  zabelie-theme.css). La pastille est un voile clair, pas un
                  orange : `text-accent` sur l'orange à 10 % mesurait 4,35:1. */}
              <span className="home-final-chip rounded-lg px-3 py-1.5 text-sm font-bold text-on-chrome">{t(lang, "rail.shop.free")}</span>
            </div>
            <p className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm">
              <Link href="/aide#comment" className="inline-flex min-h-11 items-center font-medium text-on-chrome underline-offset-4 hover:underline">
                {t(lang, "home.how.buy")}
              </Link>
              <Link href="/vendre#comment" className="inline-flex min-h-11 items-center font-medium text-on-chrome underline-offset-4 hover:underline">
                {t(lang, "home.how.sell")}
              </Link>
              <Link href="/aide#faq" className="inline-flex min-h-11 items-center font-medium text-on-chrome underline-offset-4 hover:underline">
                {t(lang, "sec.faq")}
              </Link>
            </p>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
