import { serviceStarterCopy } from "@/lib/service-starters";
import { readSellerPricing } from "@/lib/seller-pricing-server";
import { createClient as pricingClient } from "@/lib/supabase/server";
import { parseCatalogueSearch, catalogueHref, catalogueCanonical, catalogueIsWorkingView, type CatalogueSearch } from "@/lib/catalogue-query";
import { CATALOGUE_UNIVERSES, ordreVitrine, universeHref } from "@/lib/catalogue-universes";
import { AlerteRecherche } from "@/components/alerte-recherche";
import { RepereCatalogue } from "@/components/retour-catalogue";
import { DestinationProche } from "@/components/destination-proche";
import { libellesAlerteRecherche } from "@/lib/alerte-recherche-libelles";
import Link from "next/link";
import { SiteNav } from "@/components/site-nav";
import { apercus } from "@/lib/decouvertes";
import { SiteFooter } from "@/components/site-footer";
import { ProductCard } from "@/components/product-card";
import { ChoixComparaison, ComparaisonCatalogue } from "@/components/comparaison-catalogue";
import { libellesComparaison, type OffreComparable } from "@/lib/comparaison-catalogue";
import { titreCarte } from "@/lib/home-sections";
import { cardKindLabelKey, isService } from "@/lib/product-kind";
import { formatHTG } from "@/lib/sample-data";
import {
  getCatalogueCategories,
  getPublishedProductsPage,
  CATALOGUE_PAGE_SIZE,
  recordSearchMiss,
  searchFuzzyProductIds,
} from "@/lib/products";
import { sessionFingerprint } from "@/lib/search-demand";
import { headers } from "next/headers";
import { getCategoryFacets, productIdsInCategory } from "@/lib/taxonomy";
import { getLang } from "@/lib/i18n-server";
import { metaLangue } from "@/lib/langue-url";
import { partage } from "@/lib/meta-page";
import { getZonesActives, libelleZone, type Zone } from "@/lib/zones";
import { isSupabaseConfigured } from "@/lib/products";
import { isPrefetch, logLanding } from "@/lib/metrics";
import { lireZoneAcheteur } from "@/lib/zone-acheteur-serveur";
import { paramsCatalogue, texteLieu } from "@/lib/zone-acheteur";
import { lienCatalogueZone, lienPartageWhatsApp } from "@/lib/zone-partage";
import { maZoneLabels } from "@/lib/ma-zone-labels";
import { MaZone } from "@/components/ma-zone";
import { ZoneSansVendeur } from "@/components/zone-sans-vendeur";
import { PointsRetrait } from "@/components/points-retrait";
import { chargerPointsRetrait } from "@/lib/points-retrait-serveur";
import { pointsPourZone } from "@/lib/points-retrait";
import { siteUrl } from "@/lib/site-url";
import { t, tn } from "@/lib/i18n";
import { MessageErreur } from "@/components/message-erreur";
import { EtatVide } from "@/components/etat-vide";
import { Icone } from "@/components/icone";
import "./catalogue.css";

export const dynamic = "force-dynamic";

/** Each results page keeps its own canonical; search, price and sort views are noindex. */
export async function generateMetadata({ searchParams }: { searchParams: Promise<CatalogueSearch> }) {
  const [raw, lang] = await Promise.all([searchParams, getLang()]);
  const { univers, cat, sous, page } = parseCatalogueSearch(raw);
  const titleKey = univers ? CATALOGUE_UNIVERSES[univers].title : "catalog.title";
  const title = `${cat && cat !== "Tout" ? `${cat} — ` : ""}${t(lang, titleKey)} — Zabelie`;
  const description = t(lang, univers === "objets" ? "catalog.seo.objects" : univers === "numerique" ? "catalog.seo.digital" : univers === "services" ? "catalog.seo.services" : "catalog.seo.all");
  const langue = metaLangue(catalogueCanonical(raw), lang);
  const canonical = langue.alternates.canonical;
  const workingView = catalogueIsWorkingView(raw);
  const productIds = !workingView && sous ? await productIdsInCategory(sous) : null;
  const result = workingView ? null : await getPublishedProductsPage({ category: cat ?? "Tout", kind: univers ? CATALOGUE_UNIVERSES[univers].kind : undefined, page, productIds: productIds ?? undefined, sort: "recent" }).catch(() => null);
  const emptyPage = result !== null && result.items.length === 0;
  return {
    title, description,
    alternates: langue.alternates,
    ...partage(lang, title, description, canonical),
    robots: catalogueIsWorkingView(raw) || emptyPage ? { index: false, follow: true } : langue.robots,
  };
}

// Les puces viennent des produits RÉELLEMENT publiés, plus d'une liste en dur :
// celle-ci ne connaissait que les six libellés digitaux, donc aucune ne pouvait
// atteindre un produit physique — rangé sous son département (« Auto & Moto »).
// Il n'apparaissait que sous « Tout » et disparaissait dès qu'on filtrait.

export default async function CataloguePage({
  searchParams,
}: {
  searchParams: Promise<CatalogueSearch>;
}) {
  const { q, cat, sous, page, zd, zk, zq, univers: universe, minPrice, maxPrice, sort, priceRangeInvalid } = parseCatalogueSearch(await searchParams);
  const selection = universe ? CATALOGUE_UNIVERSES[universe] : undefined;
  const activeCat = cat ?? "Tout";
  const [lang, categories, zones, discovery] = await Promise.all([
    getLang(),
    getCatalogueCategories(selection?.kind),
    isSupabaseConfigured() ? getZonesActives() : Promise.resolve([] as Zone[]),
    isSupabaseConfigured() ? pricingClient().then(client => readSellerPricing(client)).then(Boolean) : false,
  ]);

  // PR-Z3 (docs/33 §4) : la zone active est la plus PROFONDE choisie —
  // katye > komin > depatman — APRÈS validation de cohérence : la cascade
  // GET sans JS laisse un `zk`/`zq` périmé survivre à un changement de `zd`
  // dans la même soumission ; un enfant qui n'appartient pas au parent
  // soumis est simplement IGNORÉ, jamais filtré à contresens.
  const zkValide = zk && zones.some((z) => z.id === zk && z.parent_id === zd) ? zk : undefined;
  const zqValide = zq && zones.some((z) => z.id === zq && z.parent_id === zkValide) ? zq : undefined;
  const zoneId = zqValide || zkValide || zd || undefined;

  // Le second niveau se résout AVANT la requête catalogue : il la restreint.
  const productIds = sous ? await productIdsInCategory(sous) : null;
  const { items: products, hasMore, total, totalExact } = await getPublishedProductsPage({
    q,
    category: activeCat,
    kind: selection?.kind,
    page,
    productIds: productIds ?? undefined,
    zoneId, minPrice, maxPrice, sort,
  });

  // Les trois étages du sélecteur, depuis la même liste (34 lignes au
  // seed) : les komin du depatman choisi, les katye de la komin choisie.
  const depatmans = zones.filter((z) => z.level === "depatman");
  const komins = zd ? zones.filter((z) => z.level === "komin" && z.parent_id === zd) : [];
  const katyes = zkValide
    ? zones.filter((z) => z.level === "katye" && z.parent_id === zkValide)
    : [];
  const zoneActive = zoneId ? zones.find((z) => z.id === zoneId) : undefined;
  // Zone mémorisée par l'acheteur (cookie `zabelie_zone`, docs/77 §11) : jamais appliquée d'office, seulement proposée.
  const maZone = zones.length ? await lireZoneAcheteur(zones) : null;
  // Rayons fins du département actif. Vide hors département, et vide tant
  // qu'aucun produit publié n'y est rangé (V-13 : jamais un rayon désert).
  const facettes =
    activeCat !== "Tout" ? await getCategoryFacets(activeCat, lang, selection?.kind) : [];

  // ── Couches 2 et 3 du capteur de demande (lot S) ─────────────────────────
  // Ordre voulu : la recherche littérale d'abord, le rattrapage ensuite, le
  // journal en dernier. Un terme n'est consigné comme MANQUANT que si les
  // deux couches ont échoué — sinon on irait recruter un vendeur pour un
  // produit qu'on a déjà, mal orthographié.
  // Le rattrapage approximatif (zabelie_search_fuzzy, insensible aux accents
  // via zabelie_search_normalize) se déclenchait seulement à ZÉRO résultat
  // littéral : dès qu'un seul produit exact existait, les variantes écrites à
  // l'oreille — « batri »/« batery », « vandè »/« vande » — restaient
  // invisibles (audit REA 2026-10-26, #7). On l'ouvre à « peu de résultats »
  // et on DÉDOUBLONNE contre les exacts. Le capteur de demande (`manque`),
  // lui, reste réservé au VRAI zéro : un miss enregistré sur 2 résultats
  // irait recruter un vendeur pour un produit qu'on a déjà.
  const SEUIL_RESULTATS_APPROCHANTS = 3;
  let approchants: typeof products = [];
  let manque = false;
  if (q && page === 1 && products.length < SEUIL_RESULTATS_APPROCHANTS && !priceRangeInvalid) {
    const ids = await searchFuzzyProductIds(q);
    if (ids.length > 0) {
      approchants = (
        await getPublishedProductsPage({ productIds: productIds ? ids.filter((id) => productIds.includes(id)) : ids, category: activeCat, kind: selection?.kind, zoneId, minPrice, maxPrice, sort, page: 1 })
      ).items;
    }
    // Un approchant déjà rendu en résultat exact ne se répète pas.
    approchants = approchants.filter((a) => !products.some((p) => p.slug === a.slug));
    if (products.length === 0 && approchants.length === 0 && minPrice === undefined && maxPrice === undefined && !zoneId) {
      manque = true;
      // Sans poivre serveur, `sessionFingerprint` rend `null` et on
      // N'ENREGISTRE PAS : un journal ré-identifiable serait pire que pas de
      // journal du tout. L'écran zéro-résultat, lui, s'affiche quand même.
      const empreinte = sessionFingerprint(await headers());
      if (empreinte) {
        // Best-effort et non bloquant : le capteur ne doit jamais faire
        // échouer la page qu'il observe.
        await recordSearchMiss({
          q,
          department: activeCat !== "Tout" ? activeCat : null,
          sessionHash: empreinte,
        });
      }
    }
  }
  // Mesure (journal Vercel, zéro PII — lib/metrics). Côté SERVEUR : la page
  // qui reçoit la navigation voit l'événement sans un octet de JS client. Le
  // garde préchargement évite de compter chaque survol de lien comme un clic.
  if (!(await isPrefetch())) {
    if (q) logLanding("search_submitted", {
      issue: total > 0 ? "exact" : approchants.length ? "suggestion" : "empty",
      zone: zoneId ? "filtered" : "all", langue: lang,
    });
    if (activeCat !== "Tout") logLanding("category_clicked", { cat: activeCat });
    if (manque) logLanding("demand_sensor_submitted");
  }

  /* Le nombre de pages se DÉDUIT du total, il ne se compte pas à part : deux
     sources donneraient deux réponses le jour où l'une dérive. `max(1, …)`
     parce qu'un catalogue vide reste « page 1 sur 1 », jamais « sur 0 ». */
  const nbPages = Math.max(1, Math.ceil(total / CATALOGUE_PAGE_SIZE));
  const serviceGuide = serviceStarterCopy(lang);

  const CATEGORIES = ["Tout", ...categories];
  // Filtre en cours = recherche OU catégorie. Sert à distinguer « rien ne
  // correspond » de « le catalogue est vide », qui appellent des réponses
  // opposées : reformuler d'un côté, publier de l'autre.
  /* La zone est le SEUL filtre actif (ni recherche, ni rayon, ni prix) : c'est le seul cas où « rien
   * dans cette zone » est une vérité sur la zone et pas sur une recherche trop étroite. Alors seulement,
   * l'écran vide propose de dire « je cherche un vendeur ici » (docs/77 §12, lot B). */
  const zoneSeule = Boolean(zoneActive) && !q && !universe && activeCat === "Tout" && !sous && minPrice === undefined && maxPrice === undefined;
  /* Aucune offre dans la zone : les points de retrait OUVERTS de cette zone (0082, docs/77 §12.6) — un
   * annuaire de boutiques, seulement quand il y en a. Chargés ICI et seulement dans ce cas : la page
   * normale ne paie pas une lecture de plus. */
  const pointsZone = zoneSeule && zoneActive && total === 0
    ? pointsPourZone(zones, await chargerPointsRetrait(), zoneActive.id, lang === "ht" ? "fr-HT" : lang)
    : [];
  /* Partager le catalogue de la zone (docs/77 §12.7, lot G) : seulement quand la zone est le SEUL filtre et
   * qu'elle a des offres — partager un catalogue vide n'aide personne. La zone vient du FILTRE de cette page,
   * jamais du cookie `zabelie_zone` ; le lien ne porte que les trois identifiants de zone. */
  const lienZone = zoneSeule && zoneActive && total > 0 ? lienCatalogueZone(siteUrl(), zones, zoneActive) : null;
  const filtre = Boolean(q) || activeCat !== "Tout" || !!universe || !!zoneId || minPrice !== undefined || maxPrice !== undefined;

  // BL-134 (FRONT-19) : pagination par lien GET, 0 JS — préserve q/cat, change page.
  const filters = {
    univers: universe, q, cat: activeCat, sous,
    zd, zk: zkValide, zq: zqValide,
    min: minPrice === undefined ? undefined : String(minPrice),
    max: maxPrice === undefined ? undefined : String(maxPrice), tri: sort,
  };
  const hrefFor = (opts: { cat?: string; sous?: string | null; page?: number; q?: string | null }) => catalogueHref(filters, {
    ...opts,
    sous: opts.sous === null ? null : (opts.sous ?? (opts.cat ? null : sous)),
    page: opts.page ?? 1,
  });
  const searchContext = Object.fromEntries(new URL(hrefFor({}), "https://zabelie.com").searchParams);
  delete searchContext.q;
  const cardLabels = {
    titleFallback: t(lang, "card.title.fallback"),
    photoMissing: t(lang, "home.photo.missing"),
    detail: t(lang, "creator.offer.open"),
    kindFile: t(lang, "card.kind.file"),
    kindService: t(lang, "card.kind.service"),
    kindPhysical: t(lang, "card.kind.physical"),
    by: t(lang, "product.by"),
    sales: t(lang, "product.sales"),
    salesOne: t(lang, "product.sales.one"),
    lang,
  };
  const catHref = (c: string) => hrefFor({ cat: c, sous: null, page: 1 });
  const sousHref = (slug: string | null) => hrefFor({ sous: slug, page: 1 });
  const libelles = libellesComparaison(lang);
  const copie = libellesAlerteRecherche(lang);
  const lienCourant = hrefFor({ page });
  const zonesLibellees = zones.map(z => ({ id: z.id, parent_id: z.parent_id, level: z.level, label: libelleZone(z, lang) }));
  const alerte = (
    <AlerteRecherche key={lienCourant} href={lienCourant} texte={copie} vide={total === 0}
      plusRecente={sort === "recent" ? products[0]?.id ?? "" : undefined}
      zones={zonesLibellees}
      univers={{ objets: t(lang, "universe.physical"), numerique: t(lang, "universe.digital"), services: t(lang, "universe.services") }} />
  );
  const actifs = [
    q && { label: "« " + q + " »", href: hrefFor({ q: null }) },
    activeCat !== "Tout" && { label: activeCat, href: catHref("Tout") },
    sous && { label: facettes.find((f) => f.slug === sous)?.label ?? sous, href: sousHref(null) },
    zoneId && { label: zoneActive ? libelleZone(zoneActive, lang) : t(lang, "zone.filter.title"), href: catalogueHref(filters, { zd: null, zk: null, zq: null }) },
    minPrice !== undefined && { label: "≥ " + formatHTG(minPrice), href: catalogueHref(filters, { min: null }) },
    maxPrice !== undefined && { label: "≤ " + formatHTG(maxPrice), href: catalogueHref(filters, { max: null }) },
    sort !== "recent" && {
      label: t(lang, sort === "ventes" ? "catalog.sort.sales" : sort === "prix-croissant" ? "catalog.sort.asc" : "catalog.sort.desc"),
      href: catalogueHref(filters, { tri: null }),
    },
  ];
  const comparer = products.length + approchants.length > 1;
  const offres: OffreComparable[] = comparer ? [...products, ...approchants].map((p, index) => {
    const type = cardKindLabelKey(p.kind, p.id);
    const prestation = isService(p.kind, p.id);
    return {
      id: p.id, href: (discovery ? "/decouvrir/" : "/produit/") + p.slug,
      titre: titreCarte(p.title, cardLabels.titleFallback, undefined, p.slug),
      prix: p.priceHTG, vendeur: p.creator, type: type && t(lang, type),
      description: p.blurb, note: p.ratingAvg, avis: p.ratingCount,
      delai: prestation ? p.deliveryDays : null,
      inclus: prestation ? p.serviceIncludes : [],
      approchante: index >= products.length,
    };
  }) : [];

  return (
    <div className="bg-grain min-h-dvh editorial-page editorial-catalogue">
      <SiteNav activeHref={universe ? universeHref(universe) : "/catalogue"} searchContext={{ query: q, filters: searchContext }} offres={apercus(products, discovery)} />

      <main id="main">
      <RepereCatalogue href={lienCourant} />
      <section className="mx-auto max-w-6xl px-5 max-sm:py-3!">
        <nav aria-label={t(lang, "nav.breadcrumb")} className="mb-5 hidden flex-wrap items-center gap-2 text-sm text-mist sm:flex">
          <Link href="/" className="-mx-1.5 inline-flex min-h-11 items-center -my-3 px-1.5 underline underline-offset-4">{t(lang, "nav.home")}</Link>
          <span aria-hidden="true">/</span>
          {selection ? <><Link href="/catalogue" className="-mx-1.5 inline-flex min-h-11 items-center -my-3 px-1.5 underline underline-offset-4">{t(lang, "catalog.title")}</Link><span aria-hidden="true">/</span><span aria-current="page">{t(lang, selection.title)}</span></> : <span aria-current="page">{t(lang, "catalog.title")}</span>}
        </nav>
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <h1>{selection ? t(lang, selection.title) : t(lang, "catalog.title")}</h1>
          <p className="text-sm whitespace-nowrap text-mist tabular-nums">
            {total === 0 && approchants.length > 0
              ? <>{copie.suggestions} ({approchants.length})</>
              : <>{totalExact ? total : `≥ ${total}`} {tn(lang, total, "catalog.results.one", "catalog.results")}</>}
            {q && <span className="sr-only"> {t(lang, "catalog.for")} « {q} »</span>}.
          </p>
        </div>
        {universe === "services" && (
          <details className="mt-2" aria-labelledby="service-buying-guide">
            <summary id="service-buying-guide" className="min-h-11 cursor-pointer py-3 text-sm font-semibold">{serviceGuide.buyerTitle}</summary>
            <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-mist">
              {serviceGuide.buyerSteps.map((step) => <li key={step}>{step}</li>)}
            </ol>
            <Link href="/vendre" className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold underline">{serviceGuide.sell}</Link>
          </details>
        )}
        {selection && <p className="mt-3 hidden max-w-2xl text-mist sm:block">{t(lang, selection.description)}</p>}
        {/* UNE LIGNE SUR TÉLÉPHONE (audit du 2026-11-10, P0-5). Les puces d'univers
            puis de rayon s'enroulaient sur cinq lignes : à 360 × 800, la première
            carte commençait à 743 px, soit exactement sous la barre du bas. Aucun
            produit dans le premier écran d'un catalogue. Sous `sm`, chaque rangée
            défile à l'horizontale (même écriture que les onglets de `/vendre`) ;
            au-delà, elle s'enroule comme avant. Les types visibles passent en tête. */}
        <div className="catalogue-commandes">
          <nav aria-label={t(lang, "universe.nav")} className="catalogue-univers flex gap-4 overflow-x-auto sm:flex-wrap sm:gap-7">
            <Link href={catalogueHref(filters, { univers: null })} aria-current={!universe ? "page" : undefined}
              className="inline-flex min-h-11 shrink-0 items-center rounded-full text-sm">
              {t(lang, "nav.catalog")}
            </Link>
            {ordreVitrine([...products, ...approchants]).map(({ key }) => (
              <Link key={key} href={catalogueHref(filters, { univers: key, cat: key === universe ? activeCat : null, sous: key === universe ? sous : null })} aria-current={universe === key ? "page" : undefined}
                className="inline-flex min-h-11 shrink-0 items-center whitespace-nowrap rounded-full text-sm">
                <span className="sm:hidden">{t(lang, key === "objets" ? "universe.physical.short" : key === "numerique" ? "universe.digital.short" : "universe.services")}</span>
                <span className="hidden sm:inline">{t(lang, CATALOGUE_UNIVERSES[key].title)}</span>
              </Link>
            ))}
          </nav>

        <details key={lienCourant} className="catalogue-filter-panel" open={priceRangeInvalid}>
          <summary>
            <Icone><path d="M3 7h3m5 0h10M3 17h10m5 0h3" /><circle cx="8.5" cy="7" r="2.5" /><circle cx="15.5" cy="17" r="2.5" /></Icone>
            {t(lang, "catalog.filters")}
            <Icone taille={16}><path d="m6 9 6 6 6-6" /></Icone>
          </summary>
        <form id="filtres-catalogue" action="/catalogue" className="grid scroll-mt-32 grid-cols-2 items-end gap-3 sm:flex sm:flex-wrap" aria-label={t(lang, "catalog.filters")}>
          {Object.entries(searchContext).filter(([key]) => !["min", "max", "tri"].includes(key)).map(([key, value]) => <input key={key} type="hidden" name={key} value={value} />)}
          {q && <input type="hidden" name="q" value={q} />}
          <label className="grid min-w-0 gap-2 text-sm text-mist sm:w-36">
            {t(lang, "catalog.min")}
            <input name="min" type="number" inputMode="numeric" min="0" max="2147483647" step="1" defaultValue={minPrice ?? ""} aria-invalid={priceRangeInvalid || undefined} aria-describedby={priceRangeInvalid ? "prix-erreur" : undefined} className="champ min-w-0" />
          </label>
          <label className="grid min-w-0 gap-2 text-sm text-mist sm:w-36">
            {t(lang, "catalog.max")}
            <input name="max" type="number" inputMode="numeric" min="0" max="2147483647" step="1" defaultValue={maxPrice ?? ""} aria-invalid={priceRangeInvalid || undefined} aria-describedby={priceRangeInvalid ? "prix-erreur" : undefined} className="champ min-w-0" />
          </label>
          <label className="col-span-2 grid min-w-0 flex-1 gap-2 text-sm text-mist sm:min-w-44">
            {t(lang, "catalog.sort")}
            <select name="tri" defaultValue={sort} className="champ min-w-0">
              <option value="recent">{t(lang, "catalog.sort.recent")}</option>
              <option value="prix-croissant">{t(lang, "catalog.sort.asc")}</option>
              <option value="prix-decroissant">{t(lang, "catalog.sort.desc")}</option>
              <option value="ventes">{t(lang, "catalog.sort.sales")}</option>
            </select>
          </label>
          <button type="submit" className="bouton bouton-primaire bouton-compact">{t(lang, "zone.filter.apply")}</button>
          {(filtre || sort !== "recent") && <Link href={universe ? universeHref(universe) : "/catalogue"} className="bouton bouton-texte bouton-compact">{t(lang, "catalog.reset")}</Link>}
          {priceRangeInvalid && <MessageErreur id="prix-erreur" className="col-span-2 w-full">{t(lang, "catalog.price.invalid")}</MessageErreur>}
        </form>

        {/* Filtre par zone (PR-Z3, docs/33 §4) — GET, cascade SANS JS :
            choisir un étage recharge la page et révèle le suivant. Masqué
            tant que la table des zones est vide (démo, ou 0069 pas encore
            en base) — un sélecteur à une option n'est pas un filtre. */}
        {universe !== "numerique" && depatmans.length > 0 && (
          <form action="/catalogue" className="mt-4 flex flex-wrap items-center gap-2">
            {universe && <input type="hidden" name="univers" value={universe} />}
            {q && <input type="hidden" name="q" value={q} />}
            {activeCat !== "Tout" && <input type="hidden" name="cat" value={activeCat} />}
            {sous && <input type="hidden" name="sous" value={sous} />}
            {minPrice !== undefined && <input type="hidden" name="min" value={minPrice} />}
            {maxPrice !== undefined && <input type="hidden" name="max" value={maxPrice} />}
            {sort !== "recent" && <input type="hidden" name="tri" value={sort} />}
            <label className="text-sm text-mist" htmlFor="zone-zd">
              {t(lang, "zone.filter.title")}
            </label>
            <select
              id="zone-zd"
              name="zd"
              defaultValue={zd ?? ""}
              aria-label={t(lang, "zone.level.depatman")}
              className="champ w-auto"
            >
              <option value="">{t(lang, "zone.filter.all")}</option>
              {depatmans.map((z) => (
                <option key={z.id} value={z.id}>
                  {libelleZone(z, lang)}
                </option>
              ))}
            </select>
            {komins.length > 0 && (
              <select
                name="zk"
                defaultValue={zkValide ?? ""}
                aria-label={t(lang, "zone.level.komin")}
                className="champ w-auto"
              >
                <option value="">{t(lang, "zone.level.komin")}</option>
                {komins.map((z) => (
                  <option key={z.id} value={z.id}>
                    {libelleZone(z, lang)}
                  </option>
                ))}
              </select>
            )}
            {katyes.length > 0 && (
              <select
                name="zq"
                defaultValue={zqValide ?? ""}
                aria-label={t(lang, "zone.level.katye")}
                className="champ w-auto"
              >
                <option value="">{t(lang, "zone.level.katye")}</option>
                {katyes.map((z) => (
                  <option key={z.id} value={z.id}>
                    {libelleZone(z, lang)}
                  </option>
                ))}
              </select>
            )}
            <button
              type="submit"
              className="bouton bouton-secondaire bouton-compact"
            >
              {t(lang, "zone.filter.apply")}
            </button>
          </form>
        )}
        {lienZone && zoneActive ? (
          <a
            href={lienPartageWhatsApp(t(lang, "zshare.text", { zone: texteLieu(zones, zoneActive, lang), url: lienZone }))}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-cloud underline"
          >
            {t(lang, "zshare.cta")}
          </a>
        ) : null}
        {universe !== "numerique" && depatmans.length > 0 ? (
          <div className="mt-4">
            <MaZone labels={maZoneLabels(lang)} resume={copie.personnelle}
              zones={zonesLibellees}
              courante={maZone ? { id: maZone.id, label: libelleZone(maZone, lang) } : null}
              hrefCatalogue={maZone && maZone.id !== zoneId ? `/catalogue?${paramsCatalogue(zones, maZone)}` : undefined} />
          </div>
        ) : null}
        </details>
        </div>

        {zoneActive && <DestinationProche lang={lang} zd={zd} zk={zkValide} />}
        {actifs.some(Boolean) && (
          <ul className="catalogue-actifs -mx-5 mt-2 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
            {actifs.map((filtre) => filtre && (
              <li key={filtre.href} className="shrink-0">
                <Link href={filtre.href} className="bouton bouton-secondaire bouton-compact">
                  <span className="sr-only">{libelles.retirer} </span>
                  <span className="max-w-48 truncate">{filtre.label}</span>
                  <Icone taille={16}><path d="m6 6 12 12M6 18 18 6" /></Icone>
                </Link>
              </li>
            ))}
          </ul>
        )}

        {zoneActive && universe !== "numerique" ? (
          <p className="mt-2 max-w-2xl text-xs leading-relaxed text-mist">{t(lang, "zone.filter.note")}</p>
        ) : null}

        {/* Filtres catégories — masqués tant qu'il n'y a rien à filtrer :
            une seule puce « Tout » n'est pas un filtre, c'est du décor. */}
        {(categories.length > 1 || (categories.length > 0 && activeCat !== "Tout")) && (
        <div className="catalogue-rayons -mx-5 mt-2 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:mt-4 sm:flex-wrap sm:px-0">
          {CATEGORIES.map((c) => (
            <Link
              key={c}
              href={catHref(c)}
              aria-current={c === activeCat ? "page" : undefined}
              className={`inline-flex min-h-11 shrink-0 items-center whitespace-nowrap rounded-full border px-4 py-1.5 text-sm ${
                c === activeCat
                  ? "border-cloud bg-cloud font-semibold text-ink"
                  : "border-line bg-surface text-mist hover:border-contour hover:text-cloud"
              }`}
            >
              {c === "Tout" ? t(lang, "home.all") : c}
            </Link>
          ))}
        </div>
        )}

        {/* Second niveau : les rayons du département actif. N'apparaît que
            s'il y a de quoi choisir — un seul rayon n'est pas une navigation,
            et zéro rayon ne doit rien afficher du tout (V-13). */}
        {facettes.length > 1 && (
          <div className="catalogue-rayons -mx-5 mt-2 flex gap-2 overflow-x-auto border-t border-line px-5 pt-2 sm:mx-0 sm:flex-wrap sm:px-0">
            <Link
              href={sousHref(null)}
              aria-current={!sous ? "page" : undefined}
              className={`inline-flex min-h-11 shrink-0 items-center rounded-full px-3 py-1 text-sm transition ${
                !sous ? "bg-cloud text-ink" : "text-mist hover:text-cloud"
              }`}
            >
              {t(lang, "catalog.allShelves")}
            </Link>
            {facettes.map((f) => (
              <Link
                key={f.slug}
                href={sousHref(f.slug)}
                aria-current={f.slug === sous ? "page" : undefined}
                className={`inline-flex min-h-11 shrink-0 items-center gap-1 rounded-full px-3 py-1 text-sm transition ${
                  f.slug === sous ? "bg-cloud text-ink" : "text-mist hover:text-cloud"
                }`}
              >
                {f.label}{" "}
                <span className="tabular-nums">
                  {f.count}
                </span>
              </Link>
            ))}
          </div>
        )}

        {/* ── CE QUE L'ÉTOILE VEUT DIRE ICI ───────────────────────────────
            Ajouté le 2026-08-27, après avoir regardé ce que font trois
            grandes places de marché.

            Les trois exposent le COMPORTEMENT du vendeur, jamais son
            identité : médailles sur les commandes honorées, note de service
            sur plusieurs critères, badge d'achat vérifié qui exige que l'avis
            vienne du compte qui a payé. Le KYC y est une condition d'ENTRÉE,
            pas un badge — et un badge d'identité ne dit rien à l'acheteur sur
            ce qui va lui arriver.

            Zabelie tient déjà l'avis d'achat vérifié, en plus strict et EN
            BASE : `0008` pose `order_id not null unique` — un avis exige une
            commande PAYÉE, un seul par commande. Ce n'est pas une politique de
            modération, c'est une contrainte Postgres.

            Ce qui manquait n'était donc pas la garantie, c'était de la DIRE :
            dans le catalogue, une note s'affichait comme une étoile ordinaire.

            ⚠️ ET LA LIGNE NE S'AFFICHE QUE S'IL Y A UNE ÉTOILE À EXPLIQUER.
            Expliquer un symbole absent de l'écran, c'est le motif « un filet
            sur un chemin impraticable » de CLAUDE.md, transposé à une phrase :
            elle rendrait toujours quelque chose, et n'informerait personne. */}
        {products.some((p) => p.ratingAvg !== null) && (
          <p className="mt-1 flex items-start gap-1.5 text-xs text-mist">
            <Icone taille={16} className="stroke-success">
              <path d="M5 12l4.5 4.5L19 7" />
            </Icone>
            {t(lang, "catalog.reviews.proof")}
          </p>
        )}
        {(page > 1 || products.length > 0 || approchants.length > 0) && alerte}
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-16">
        {/* Titre de la grille, lu et non affiché (chantier design, Phase 5) : sans
            lui, le h1 « Katalòg » menait droit aux h3 des cartes (heading-order). */}
        <h2 className="sr-only">{t(lang, "catalog.results.heading")}</h2>
        {approchants.length === 0 && products.length === 0 ? (
          page > 1 ? (
            /* PAGE HORS LIMITES — trouvé en PARCOURANT le catalogue, pas en
               le relisant : `/catalogue?page=3` sur un catalogue de deux pages
               affichait « le catalogue est encore vide », ce qui est FAUX, et
               sans aucun moyen de revenir — le pied de pagination vivait dans
               la branche « il y a des produits ». Un lien périmé, une URL
               retapée, et le visiteur était dans un cul-de-sac qui lui disait
               en plus que la boutique n'avait rien à vendre. */
            <EtatVide titre={t(lang, "catalog.page404.t")} texte={t(lang, "catalog.page404.b")}>
              <Link
                href={hrefFor({ page: 1 })}
                className="bouton bouton-primaire mt-5"
              >
                {t(lang, "catalog.page404.cta")}
              </Link>
            </EtatVide>
          ) : manque ? (
            <EtatVide titre={<>{t(lang, "catalog.miss.title")} « {q} »</>} texte={t(lang, "catalog.miss.body")}>
              {alerte}
              {facettes.length > 0 && (
                <div className="mt-6">
                  <p className="text-xs uppercase tracking-wide text-mist">
                    {t(lang, "catalog.miss.shelves")}
                  </p>
                  <div className="mt-2 flex flex-wrap justify-center gap-2">
                    {facettes.slice(0, 6).map((f) => (
                      <Link
                        key={f.slug}
                        href={hrefFor({ sous: f.slug, q: null, page: 1 })}
                        className="inline-flex min-h-11 items-center rounded-full border border-line px-3 py-1 text-xs text-mist hover:text-cloud"
                      >
                        {f.label} {f.count}
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              <Link href={hrefFor({ q: null, page: 1 })} className="bouton bouton-primaire bouton-compact mt-2">
                {t(lang, "catalog.resetSearch")}
              </Link>
              <p className="mt-6 text-sm text-cloud">{t(lang, "catalog.miss.know")}</p>
              <a
                href={`https://wa.me/?text=${encodeURIComponent(
                  `Zabelie: ${q}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="bouton bouton-texte bouton-compact mt-3"
              >
                {t(lang, "catalog.miss.share")}
              </a>
            </EtatVide>
          ) : zoneSeule && zoneActive ? (
            <EtatVide titre={t(lang, "zsv.title").replace("{zone}", libelleZone(zoneActive, lang))} texte={t(lang, "zsv.body")}>
              {alerte}
              {pointsZone.length > 0 && (
                <div className="mx-auto mt-4 max-w-md">
                  <PointsRetrait points={pointsZone} labels={{ title: t(lang, "pr.title"), note: t(lang, "pr.note"), call: t(lang, "pr.call") }} />
                </div>
              )}
              <ZoneSansVendeur
                zoneId={zoneActive.id}
                shareHref={`https://wa.me/?text=${encodeURIComponent(
                  t(lang, "zsv.shareText").replace("{zone}", libelleZone(zoneActive, lang)).replace("{url}", `${siteUrl()}/vendre`),
                )}`}
                labels={{ ask: t(lang, "zsv.ask"), asking: t(lang, "zsv.asking"), asked: t(lang, "zsv.asked"), error: t(lang, "zsv.error"), share: t(lang, "zsv.share") }}
              />
              <Link href="/catalogue" className="bouton bouton-texte bouton-compact mt-4">
                {t(lang, "catalog.reset")}
              </Link>
            </EtatVide>
          ) : minPrice !== undefined || maxPrice !== undefined || !!zoneId ? (
            <EtatVide titre={t(lang, "catalog.none")}>
              {alerte}
              {zoneId && <Link className="bouton bouton-secondaire mt-2" href={catalogueHref(filters, { zd: null, zk: null, zq: null })}>{copie.elargir}</Link>}
              <Link href={q ? hrefFor({ q: null, page: 1 }) : universe ? universeHref(universe) : "/catalogue"} className="bouton bouton-texte bouton-compact mt-4">{t(lang, q ? "catalog.resetSearch" : "catalog.reset")}</Link>
            </EtatVide>
          ) : filtre && !q ? (
            <EtatVide
              titre={t(lang, "catalog.cat0.t")}
            >
              {alerte}
              <Link href="/catalogue" className="bouton bouton-primaire mt-3">
                {t(lang, "catalog.cat0.b")}
              </Link>
            </EtatVide>
          ) : filtre ? (
            <EtatVide titre={t(lang, "catalog.none")}>
              {alerte}
              <Link href="/catalogue" className="bouton bouton-texte bouton-compact mt-4">
                {t(lang, "catalog.reset")}
              </Link>
            </EtatVide>
          ) : (
            <EtatVide titreBalise="h2" titre={t(lang, "catalog.empty.title")} texte={t(lang, "catalog.empty.body")}>
              {alerte}
              <Link href="/aide#comment" className="bouton bouton-primaire bouton-compact mt-4">{t(lang, "home.how.buy")}<span aria-hidden="true">→</span></Link>
              <Link
                href="/vendre"
                className="bouton bouton-texte mt-5"
              >
                {t(lang, "catalog.empty.cta")}
              </Link>
            </EtatVide>
          )
        ) : (
          <ComparaisonCatalogue key={hrefFor({ page })} offres={offres} libelles={libelles}>
            {/* EXACTS D'ABORD, APPROCHANTS ENSUITE (audit du 2026-11-10, P0-1).
                Depuis que le rattrapage s'ouvre à « peu de résultats » (audit
                #7), une recherche qui trouvait 1 ou 2 exacts ET des approchants
                n'affichait QUE les approchants : la grille des exacts vivait
                dans la branche « aucun approchant ». Le visiteur perdait
                précisément le produit qu'il avait nommé. Les deux grilles sont
                désormais commandées chacune par SA liste, jamais l'une par
                l'autre (tests/catalogue-exacts-approchants.test.ts). */}
            {products.length > 0 && (
            <>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 catalogue-grille">
              {products.map((p) => (
                <div key={p.slug} className="flex min-w-0 flex-col only:col-span-full [&>a]:flex-1">
                  <ProductCard discovery={discovery} product={p} labels={cardLabels} single={products.length === 1} priority={p === products[0]} />
                  {comparer && <ChoixComparaison id={p.id} />}
                </div>
              ))}
            </div>
            {(hasMore || page > 1) && (
              /* PIED DE PAGINATION (2026-08-17). Il n'y avait qu'un « Voir
                 plus » : arrivé page 3, le visiteur ne savait ni où il était
                 ni comment revenir. Trois éléments, tous en liens GET — ça
                 marche sans JavaScript, comme le reste du catalogue. */
              <nav className="mt-10 flex items-center justify-center gap-3 text-sm">
                {page > 1 ? (
                  <Link
                    href={hrefFor({ page: page - 1 })}
                    className="bouton bouton-secondaire bouton-compact"
                  >
                    {t(lang, "catalog.prev")}
                  </Link>
                ) : null}
                <span className="numeric text-mist">
                  {t(lang, "catalog.pageOf")
                    .replace("{n}", String(page))
                    .replace("{total}", String(nbPages))}
                </span>
                {hasMore ? (
                  <Link
                    href={hrefFor({ page: page + 1 })}
                    className="bouton bouton-secondaire bouton-compact"
                  >
                    {t(lang, "catalog.more")}
                  </Link>
                ) : null}
              </nav>
            )}
            </>
            )}
            {approchants.length > 0 && (
              /* Couche 2 : la similarité a rattrapé (accents, frappe). On le DIT —
                 présenter un approchant comme un résultat exact fait douter de tout
                 le catalogue. Sans exact, le libellé dit « aucun résultat exact » ;
                 avec, il annonce une seconde liste, SOUS la grille des exacts. */
              <div className={products.length === 0 ? undefined : "mt-8"}>
                <p className="mb-4 rounded-xl border border-line bg-surface/40 px-4 py-3 text-sm text-mist">
                  {t(lang, products.length === 0 ? "catalog.fuzzy" : "catalog.fuzzy.more")}
                </p>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 catalogue-grille">
                  {approchants.map((p) => (
                    <div key={p.slug} className="flex min-w-0 flex-col only:col-span-full [&>a]:flex-1">
                      <ProductCard discovery={discovery} product={p} labels={cardLabels} single={approchants.length === 1} priority={products.length === 0 && p === approchants[0]} />
                      {comparer && <ChoixComparaison id={p.id} />}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </ComparaisonCatalogue>
        )}
      </section>
      </main>

      <SiteFooter />
    </div>
  );
}
