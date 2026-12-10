import { EDITORIAL_PATHS } from "@/lib/editorial-routing";
import { CATALOGUE_UNIVERSES, catalogueUniverse } from "@/lib/catalogue-universes";
import { BUYING_GUIDES, guideHref, guideMeta } from "@/lib/buying-guides";
import type { MetadataRoute } from "next";
import { getProductsForSitemap } from "@/lib/products";
import { getBoutikSlug } from "@/lib/creators";
import { hrefBoutique } from "@/lib/boutique-href";
import { getMenuRayons, rayonsPeuples } from "@/lib/taxonomy";
import { siteUrl } from "@/lib/site-url";
import { LANGS_INDEXEES, cheminLocalise, estCheminLocalisable, metaLangue } from "@/lib/langue-url";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  /* ⚠️ `siteUrl()` et pas `process.env.NEXT_PUBLIC_SITE_URL` — même
   * correction que `app/robots.ts`, mesurée le 2026-08-28. Ce fichier et
   * `app/layout.tsx` (qui pose `metadataBase`) résolvaient l'origine
   * différemment : un sitemap pouvait annoncer un domaine que les canoniques
   * ne confirmaient pas. Une seule fonction décide désormais. */
  const base = siteUrl();
  const products = await getProductsForSitemap().catch(() => []);
  const rayons = await getMenuRayons("fr").catch(() => []);

  /* UNE ENTRÉE PAR LANGUE INDEXÉE (`/ht/…`, `/fr/…` — lib/langue-url.ts),
   * chacune avec ses alternates. Une page qui n'a pas d'adresse par langue
   * (`/createur/<id>` d'un vendeur sans slug) garde son entrée unique. */
  type Frequence = MetadataRoute.Sitemap[number]["changeFrequency"];
  const declinaisons = (chemin: string, priority: number, changeFrequency: Frequence = "weekly"): MetadataRoute.Sitemap => {
    if (!estCheminLocalisable(chemin.split("?")[0])) return [{ url: `${base}${chemin}`, changeFrequency, priority }];
    const languages = {
      ht: `${base}${cheminLocalise(chemin, "ht")}`,
      fr: `${base}${cheminLocalise(chemin, "fr")}`,
      "x-default": `${base}${cheminLocalise(chemin, "fr")}`,
    };
    return LANGS_INDEXEES.map((lang) => ({ url: `${base}${cheminLocalise(chemin, lang)}`, changeFrequency, priority, alternates: { languages } }));
  };

  const staticRoutes: MetadataRoute.Sitemap = [
    "/",
    "/catalogue",
    "/categories",
    "/catalogue?univers=objets",
    "/catalogue?univers=numerique",
    "/catalogue?univers=services",
    "/vendre",
    "/ouvrir-ma-boutique",
    "/produits-interdits",
    "/developpeurs",
  ].filter((path) => {
    if (path === "/categories") return rayonsPeuples(rayons).length > 0;
    if (!path.startsWith("/catalogue")) return true;
    const universe = catalogueUniverse(new URL(path, base).searchParams.get("univers"));
    return universe ? products.some((p) => p.kind === CATALOGUE_UNIVERSES[universe].kind) : products.length > 0;
  }).flatMap((path) => declinaisons(path, path === "/" ? 1 : 0.7));

  // Correctif audit : un incident Supabase transitoire ne doit pas faire
  // échouer le sitemap entier (500 sur chaque crawl) — les routes statiques
  // restent utiles même sans les routes produit/créateur ce coup-ci.

  const productRoutes: MetadataRoute.Sitemap = products.flatMap((p) => declinaisons(`/produit/${p.slug}`, 0.8));

  const creatorIds = Array.from(
    new Set(products.map((p) => p.creatorId).filter((id): id is string => !!id))
  );

  /* ── L'ADRESSE DÉCLARÉE DOIT ÊTRE L'ADRESSE CANONIQUE ─────────────────────
   *
   * Défaut mesuré le 2026-08-28 : ce sitemap émettait `/createur/<uuid>`,
   * alors que `app/createur/[id]/page.tsx` pose `canonical: /boutik/<slug>`.
   * Il déclarait donc à Google exactement les URLs NON canoniques du site, et
   * omettait `/boutik/<slug>` — la seule des deux qui porte un
   * `generateMetadata`, et la seule qu'un vendeur colle dans WhatsApp.
   *
   * `hrefBoutique` est la fonction qui tranche déjà entre les deux partout
   * ailleurs dans le dépôt ; on ne réimplémente pas sa décision ici, on
   * l'appelle. Un vendeur sans slug garde `/createur/<id>`, qui reste une
   * adresse valide — le repli n'omet personne.
   *
   * ⚠️ COÛT CONNU : une lecture de fiche par vendeur. Acceptable au volume
   * actuel (2 produits publiés au 2026-08-28), et à remplacer par une
   * fonction SQL qui rend les slugs en lot AVANT que le catalogue n'atteigne
   * quelques centaines de vendeurs. Écrit ici pour que le seuil soit connu,
   * pas découvert. */
  const creators = await Promise.all(
    creatorIds.map(async (id) => ({ id, boutikSlug: await getBoutikSlug(id) }))
  );
  const creatorRoutes: MetadataRoute.Sitemap = creators.flatMap((c) => declinaisons(hrefBoutique(c), 0.6));

  // Only stocked departments belong in the discovery sitemap. No invented lastModified dates.
  const rayonRoutes: MetadataRoute.Sitemap = rayons.filter((r) => !r.vide).flatMap((r) => declinaisons(r.href, 0.6));

  /* Guides et pages éditoriales : seules les versions `ht` et `fr` sont
   * déclarées, avec les mêmes hreflang que leurs pages (`guideMeta`,
   * `metaLangue`). Les versions `en`/`es` sont servies en `noindex` : les
   * annoncer ici contredirait leur propre balise. */
  const absolues = (languages: Record<string, string>) =>
    Object.fromEntries(Object.entries(languages).map(([cle, href]) => [cle, `${base}${href}`]));
  const guideRoutes: MetadataRoute.Sitemap = LANGS_INDEXEES.flatMap((lang) => [undefined, ...BUYING_GUIDES.map((guide) => guide.slug)].map((slug) => ({
    url: `${base}${guideHref(lang, slug)}`,
    alternates: { languages: absolues(guideMeta(lang, slug).alternates.languages) },
  })));
  const editorialRoutes: MetadataRoute.Sitemap = EDITORIAL_PATHS.flatMap((path) => LANGS_INDEXEES.map((lang) => ({
    url: `${base}${cheminLocalise(path, lang)}`,
    alternates: { languages: absolues(metaLangue(path, lang).alternates.languages) },
  })));
  return [...editorialRoutes, ...staticRoutes, ...rayonRoutes, ...productRoutes, ...creatorRoutes, ...guideRoutes];
}
