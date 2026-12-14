import Link from "next/link";
import { Icone } from "@/components/icone";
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
import "./decouvertes.css";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const c = decouverteCopy(await getLang());
  return { title: c.title, description: c.privacy, alternates: { canonical: "/decouvertes" }, robots: { index: false, follow: true } };
}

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
    photoMissing: t(lang, "home.photo.missing"), detail: t(lang, "creator.offer.open"),
  };
  function grille(liste: ProductView[], titre: string) {
    return (
      <section className="mt-5 min-w-0 sm:mt-7">
        <h2 className="titre-section">{titre}</h2>
        <div className="decouvertes-grille mt-3 grid grid-cols-2 gap-3 sm:mt-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
          {liste.slice(0, 12).map(p => (
            <ProductCard key={p.id} product={p} discovery={discovery} labels={labels} single={liste.length === 1} />
          ))}
        </div>
      </section>
    );
  }
  return <div className="bg-grain min-h-dvh">
    <SiteNav offres={offres} />
    <main id="main" className="mx-auto max-w-6xl px-5 pt-4 pb-10 sm:pt-8 sm:pb-16">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1>{c.title}</h1>
        <Link prefetch={false} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold underline-offset-4 hover:underline" href="/alertes-achat">
          <Icone><path d="M18 10a6 6 0 0 0-12 0c0 3-1 5-2 6v1h16v-1c-1-1-2-3-2-6ZM10 20a2.5 2.5 0 0 0 4 0M12 4V2" /></Icone>
          {libellesAlertes(lang).titre}
        </Link>
      </div>
      <nav aria-label={c.title} className="decouvertes-onglets mt-1 flex justify-between gap-2 border-b border-line sm:mt-3 sm:justify-start sm:gap-8">
        {onglets.map(o => (
          <Link key={o} prefetch={false} aria-current={vue === o ? "page" : undefined}
            href={o === "personnel" ? "/decouvertes" : "/decouvertes?vue=" + o}
            className="inline-flex min-h-11 min-w-11 items-center justify-center text-center text-sm text-balance">
            {titres[o]}
          </Link>
        ))}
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
      <Link href="/catalogue" className="bouton bouton-secondaire mt-6 w-full sm:mt-8 sm:w-auto">
        {c.open}
        <Icone taille={16}><path d="M4 12h16m-6-6 6 6-6 6" /></Icone>
      </Link>
    </main>
    <SiteFooter />
  </div>;
}
