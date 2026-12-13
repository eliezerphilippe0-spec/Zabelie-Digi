import Link from "next/link";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { IdeesPersonnelles } from "@/components/idees-personnelles";
import { ProductCard } from "@/components/product-card";
import { VentesFlash } from "@/components/ventes-flash";
import { apercus, saison, selectionSaison } from "@/lib/decouvertes";
import { decouverteCopy } from "@/lib/decouvertes-copy";
import { libellesAlertes } from "@/lib/alertes-achat-libelles";
import { offresFlashVitrine } from "@/lib/flash";
import { varierVendeurs, chargerSelection } from "@/lib/home-sourcing";
import { t } from "@/lib/i18n";
import { getLang } from "@/lib/i18n-server";
import { tendancesCatalogue } from "@/lib/indicateurs-marche-serveur";
import { getPublishedProducts, isSupabaseConfigured, type ProductView } from "@/lib/products";
import { readSellerPricing } from "@/lib/seller-pricing-server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const onglets = ["personnel", "saison", "tendances", "promos"] as const;

async function promotions(produits: ProductView[]) {
  if (!produits.length || !isSupabaseConfigured()) return [];
  try {
    const prix = new Map(produits.map(p => [p.id, p.priceHTG]));
    const flash = await offresFlashVitrine(await createClient(), createAdminClient(), [...prix.keys()]);
    return flash.filter(o => o.prixFlashHtg >= 0 && o.prixFlashHtg < (prix.get(o.productId) ?? 0)
      && (o.unitesMax === null || (o.vendues !== null && o.vendues < o.unitesMax)));
  } catch { return []; }
}

export default async function Decouvertes({ searchParams }: { searchParams: Promise<{ vue?: string | string[] }> }) {
  const [lang, params, catalogue, attribution] = await Promise.all([
    getLang(), searchParams,
    getPublishedProducts().then(lot => chargerSelection(lot, vendeur => getPublishedProducts(undefined, vendeur))).catch(() => null),
    isSupabaseConfigured() ? createClient().then(client => readSellerPricing(client)).then(Boolean).catch(() => null) : false,
  ]);
  const c = decouverteCopy(lang);
  const vue = onglets.find(o => o === params.vue) ?? "personnel";
  const titres = { personnel: c.personal, saison: c.season, tendances: c.rising, promos: c.deals };
  const indisponible = catalogue === null || attribution === null;
  const produits = indisponible ? [] : varierVendeurs(catalogue);
  const discovery = attribution === true;
  const offres = apercus(produits, discovery);
  const theme = saison(new Date());
  const saisonniers = vue === "saison" ? selectionSaison(produits, theme) : [];
  const populaires = vue === "tendances" ? await tendancesCatalogue(produits) : [];
  const flash = vue === "promos" ? await promotions(produits) : [];
  const labels = {
    lang, kindFile: t(lang, "card.kind.file"), kindService: t(lang, "card.kind.service"),
    kindPhysical: t(lang, "card.kind.physical"), titleFallback: t(lang, "card.title.fallback"),
    by: t(lang, "product.by"), sales: t(lang, "product.sales"), salesOne: t(lang, "product.sales.one"),
    photoMissing: t(lang, "home.photo.missing"),
  };
  function grille(liste: ProductView[], titre: string) {
    return <section className="mt-6"><h2 className="titre-section">{titre}</h2>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {liste.slice(0, 12).map(p => <ProductCard key={p.id} product={p} discovery={discovery} labels={labels} />)}
      </div></section>;
  }
  return <div className="bg-grain min-h-dvh">
    <SiteNav offres={offres} />
    <main id="main" className="mx-auto max-w-6xl px-5 py-7 sm:py-10">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1>{c.title}</h1>
        <Link prefetch={false} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold underline" href="/alertes-achat">
          {libellesAlertes(lang).titre}<span aria-hidden="true">↗</span>
        </Link>
      </div>
      <nav aria-label={c.title} className="mt-4 flex flex-wrap gap-2 border-b border-line pb-3">
        {onglets.map(o => <Link key={o} prefetch={false} aria-current={vue === o ? "page" : undefined}
          href={o === "personnel" ? "/decouvertes" : "/decouvertes?vue=" + o}
          className={`bouton bouton-compact ${vue === o ? "bouton-primaire" : "bouton-secondaire"}`}>{titres[o]}</Link>)}
      </nav>
      {!produits.length ? <p role="status" className="mt-6">{indisponible ? c.fail : c.empty}</p> : <>
        {vue === "personnel" && <IdeesPersonnelles offres={offres} texte={c}>{grille(produits, c.fresh)}</IdeesPersonnelles>}
        {vue === "saison" && (saisonniers.length ? grille(saisonniers, c[theme]) : <>
          <p className="mt-5 text-mist">{c.noSeason}</p>{grille(produits, c.fresh)}
        </>)}
        {vue === "tendances" && <>
          <p className="mt-5 max-w-2xl text-mist">{populaires.length ? c.trend : c.noTrend}</p>
          {populaires.length ? grille(populaires, c.rising) : grille(produits, c.fresh)}
        </>}
        {vue === "promos" && (flash.length ? <VentesFlash lang={lang} offres={flash} produits={produits} discovery={discovery} /> :
          <><p className="mt-5 max-w-2xl text-mist">{c.noPromo}</p>{grille(produits, c.fresh)}</>)}
      </>}
      <Link href="/catalogue" className="bouton bouton-secondaire mt-6">{c.open}</Link>
    </main>
    <SiteFooter />
  </div>;
}
