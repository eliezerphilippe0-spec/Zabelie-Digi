import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as React from "react";
import * as jsxRuntime from "react/jsx-runtime";
import { renderToStaticMarkup } from "react-dom/server";
import { NextResponse } from "next/server";
import { loadRoute } from "./helpers/route-harness";
import * as langueUrl from "../lib/langue-url";
import { cheminLocalise } from "../lib/langue-url";
import { ProductCard } from "../components/product-card";
import { CategoryChips } from "../components/category-chips";
import type { ProductView } from "../lib/products";
import * as domaines from "../lib/domaines";
import { renvoiWww } from "../lib/domaines";
import * as metaPage from "../lib/meta-page";
import * as i18n from "../lib/i18n";
import * as boutikSlug from "../lib/boutik-slug";
import * as filAriane from "../lib/jsonld-fil-ariane";
import { jsonLdFilAriane } from "../lib/jsonld-fil-ariane";
import { catalogueCanonical } from "../lib/catalogue-query";

/**
 * COHÉRENCE DES URLS — lot SEO du 2026-12-09 (zabelie.com mesuré le même jour).
 *
 * Les canoniques sont préfixées par la langue servie (`/fr/produit/x`), mais les
 * liens internes, le JSON-LD et la canonique de `/createur/<id>` visaient encore
 * l'adresse sans préfixe : chaque lien interne pointait vers une page qui se
 * déclare elle-même non canonique.
 *
 * Les gardes ci-dessous EXÉCUTENT le code (rendu HTML, route, metadata) quand
 * c'est possible ; les assertions structurelles portent sur la liaison
 * (la valeur passée au `href`), pas sur la présence d'un texte.
 */

const lire = (p: string) => readFileSync(p, "utf8");

/* ── U1 — l'aide unique : cheminLocalise, avec ses deux replis ─────────── */
test("U1 — cheminLocalise préfixe ce qui a une adresse par langue, et rien d'autre", () => {
  assert.equal(cheminLocalise("/produit/kasav", "ht"), "/ht/produit/kasav");
  assert.equal(cheminLocalise("/boutik/atelier", "fr"), "/fr/boutik/atelier");
  assert.equal(cheminLocalise("/catalogue?cat=Mode", "fr"), "/fr/catalogue?cat=Mode");
  assert.equal(cheminLocalise("/aide", "ht"), "/ht/aide", "les pages éditoriales ont leur route /ht/aide");
  // en/es : servis par le cookie — un préfixe /fr/ ferait basculer le visiteur en français.
  assert.equal(cheminLocalise("/produit/kasav", "en"), "/produit/kasav");
  assert.equal(cheminLocalise("/catalogue", "es"), "/catalogue");
  // Sans adresse par langue : `/fr/panier` ou `/fr/createur/x` seraient des 404.
  for (const chemin of ["/panier", "/createur/abc", "/aide#faq", "/mes-achats"]) assert.equal(cheminLocalise(chemin, "fr"), chemin);
});

/* ── U2 — la carte produit vise la canonique ───────────────────────────── */
const produit = { id: "p1", slug: "kasav", title: "Kasav", creator: "M", creatorId: "s", kind: "physical", sousRayonSlug: null, category: "", priceHTG: 10, sales: 0, ratingAvg: null, ratingCount: 0, accent: "", coverUrl: null, blurb: "", deliveryDays: 1, serviceIncludes: [] } as unknown as ProductView;
const libelles = (lang: "fr" | "ht" | "en") => ({ kindFile: "", kindService: "", kindPhysical: "", by: "", sales: "", salesOne: "", lang });
const hrefCarte = (lang: "fr" | "ht" | "en", discovery = false) =>
  /href="([^"]+)"/.exec(renderToStaticMarkup(React.createElement(ProductCard, { product: produit, labels: libelles(lang), discovery })))?.[1];

test("U2 — ProductCard : /ht/produit/<slug> en kreyòl, sans préfixe en en/es, /decouvrir inchangé", () => {
  assert.equal(hrefCarte("ht"), "/ht/produit/kasav");
  assert.equal(hrefCarte("fr"), "/fr/produit/kasav");
  assert.equal(hrefCarte("en"), "/produit/kasav");
  assert.equal(hrefCarte("ht", true), "/decouvrir/kasav", "le parcours de découverte (grille tarifaire) ne change pas");
});

/* ── U3 — les rubriques de l'en-tête : liens préfixés, état actif intact ── */
test("U3 — CategoryChips : liens préfixés, aria-current comparé sur le chemin sans préfixe", () => {
  const html = renderToStaticMarkup(React.createElement(CategoryChips, {
    lang: "ht",
    rayons: [],
    labels: { all: "Tout", more: "+", nav: "Rayons" },
    links: [{ href: "/catalogue?univers=objets", label: "Objets" }, { href: "/aide", label: "Aide" }],
    activeHref: "/catalogue?univers=objets",
  }));
  const liens = [...html.matchAll(/<a ([^>]*)>/g)].map((m) => m[1]);
  assert.ok(liens.some((a) => a.includes('href="/ht/catalogue"')), "lien « tout le catalogue » préfixé");
  assert.ok(liens.some((a) => a.includes('aria-current="page"') && a.includes('href="/ht/catalogue?univers=objets"')), "l'état actif suit le lien préfixé");
  assert.ok(liens.some((a) => a.includes('href="/ht/aide"')));
  assert.ok(!liens.some((a) => /href="\/catalogue/.test(a)), "aucun lien sans préfixe");
});

/* ── U4 — fiche produit : lien retour et lien vendeur ─────────────────── */
test("U4 — fiche produit : retour au catalogue et lien vendeur vers les adresses canoniques", () => {
  const src = lire("app/produit/[slug]/page.tsx");
  assert.match(src, /href=\{cheminLocalise\("\/catalogue", lang\)\}\s*className="inline-flex min-h-11 items-center text-sm text-mist hover:text-cloud"\s*>\s*\{t\(lang, "product\.back"\)\}/);
  // Liaison : `boutikSlug` est le résultat de getBoutikSlug(creatorId), puis passé à hrefBoutique.
  assert.match(src, /const \[reviews, physical, medias, compareHtg, flash, boutikSlug\] = await Promise\.all\(\[[\s\S]*?product\.creatorId \? getBoutikSlug\(product\.creatorId\)\.catch\(\(\) => null\) : Promise\.resolve\(null\),\s*\]\);/);
  assert.match(src, /href=\{cheminLocalise\(hrefBoutique\(\{ id: product\.creatorId, boutikSlug \}\), lang\)\}/);
  assert.doesNotMatch(src, /href=\{`\/createur\/\$\{product\.creatorId\}`\}/);
});

/* ── U5 — /createur/<id> canonicalise vers /<lang>/boutik/<slug> ───────── */
async function metaCreateur(lang: string, boutikSlug: string | null) {
  const mod = loadRoute("app/createur/[id]/page.tsx", {
    "@/lib/creators": { getCreator: async () => ({ displayName: "Atelier", boutikSlug }) },
    "@/lib/i18n-server": { getLang: async () => lang },
    "@/lib/langue-url": langueUrl,
    "@/lib/boutique-href": { hrefBoutique: () => "" },
    "@/components/boutique-vue": { BoutiqueVue: () => null },
    "react/jsx-runtime": jsxRuntime,
  });
  return JSON.parse(JSON.stringify(await mod.generateMetadata({ params: Promise.resolve({ id: "u1" }) })));
}
test("U5 — /createur/<id> : canonique préfixée par la langue servie", async () => {
  assert.equal((await metaCreateur("ht", "atelier")).alternates.canonical, "/ht/boutik/atelier");
  const en = await metaCreateur("en", "atelier");
  assert.equal(en.alternates.canonical, "/fr/boutik/atelier");
  assert.deepEqual(en.robots, { index: false, follow: true });
  assert.equal((await metaCreateur("fr", null)).alternates, undefined, "sans slug, pas de canonique inventée");
});

/* ── U6 — /decouvrir/<slug> redirige vers la canonique, comportement inchangé ── */
async function redirectionDecouvrir(lang: string) {
  const mod = loadRoute("app/decouvrir/[slug]/route.ts", {
    "next/server": { NextResponse },
    "@/lib/products": { getProductView: async () => ({ id: "p1" }), isSupabaseConfigured: () => false },
    "@/lib/i18n-server": { getLang: async () => lang },
    "@/lib/langue-url": langueUrl,
  });
  const req = Object.assign(new Request("https://zabelie.test/decouvrir/kasav"), { cookies: { get: () => undefined } });
  return mod.GET(req, { params: Promise.resolve({ slug: "kasav" }) });
}
test("U6 — /decouvrir/<slug> : 302 vers /<lang>/produit/<slug>, noindex et no-store gardés", async () => {
  const ht = await redirectionDecouvrir("ht");
  assert.equal(ht.status, 302);
  assert.equal(new URL(ht.headers.get("location")!).pathname, "/ht/produit/kasav");
  assert.equal(ht.headers.get("x-robots-tag"), "noindex");
  assert.equal(ht.headers.get("cache-control"), "private, no-store");
  assert.equal(new URL((await redirectionDecouvrir("en")).headers.get("location")!).pathname, "/produit/kasav");
});

/* ── U7 — les autres liens prioritaires passent par la même aide ───────── */
test("U7 — pied de page, accueil, ventes flash, guides, page indisponible : liens via cheminLocalise", () => {
  const attendus: [string, RegExp][] = [
    ["components/site-footer.tsx", /<Link href=\{cheminLocalise\("\/catalogue", lang\)\} className=\{LIEN\}>/],
    ["components/site-footer.tsx", /<Link href=\{cheminLocalise\("\/catalogue\?univers=numerique", lang\)\} className=\{LIEN\}>/],
    ["components/ventes-flash.tsx", /href=\{discovery \? `\/decouvrir\/\$\{p\.slug\}` : cheminLocalise\(`\/produit\/\$\{p\.slug\}`, lang\)\}/],
    ["app/page.tsx", /<Link href=\{cheminLocalise\(href, cardLabels\.lang\)\} className="bouton bouton-texte/],
    ["app/page.tsx", /href=\{cheminLocalise\(`\/catalogue\?cat=\$\{encodeURIComponent\(category\)\}`, lang\)\}/],
    ["app/guides/[lang]/[slug]/page.tsx", /<Link href=\{cheminLocalise\(guide\.catalogue, lang\)\} className="bouton bouton-primaire/],
    ["app/indisponible/page.tsx", /href=\{cheminLocalise\(hrefBoutique\(boutique\), lang\)\}/],
  ];
  for (const [fichier, motif] of attendus) assert.match(lire(fichier), motif, fichier);
});

/* ── W — lot 4 : www.zabelie.com redirige en 308 vers zabelie.com ──────── */
test("W1 — renvoiWww : seul l'hôte www.zabelie.com est renvoyé, chemin et requête gardés", () => {
  assert.equal(renvoiWww("www.zabelie.com", "/fr/produit/kasav", "?ref=abc123")?.toString(), "https://zabelie.com/fr/produit/kasav?ref=abc123");
  assert.equal(renvoiWww("www.zabelie.com", "/", "")?.toString(), "https://zabelie.com/");
  // Pas de redirection ouverte : le chemin est posé, jamais résolu.
  assert.equal(renvoiWww("www.zabelie.com", "//evil.example/x", "")?.host, "zabelie.com");
  for (const hote of ["zabelie.com", "www.boutik.ht", "boutik.ht", "zabelie-git-x.vercel.app", "localhost", "127.0.0.1", "", "shop.zabelie.com"]) {
    assert.equal(renvoiWww(hote, "/", ""), null, `${hote} ne doit pas être renvoyé`);
  }
});

function proxyExecute(resolus: string[] = []) {
  return loadRoute("proxy.ts", {
    "next/server": { NextResponse },
    "@/lib/domaines": { ...domaines, resoudreDomaine: async (hote: string) => { resolus.push(hote); return null; } },
    "@/lib/content-security-policy": { contentSecurityPolicy: () => "default-src 'self'" },
    "@/lib/supabase/config": { configPublique: () => { throw new Error("démo"); } },
    "@/lib/site-url": { siteUrl: () => "https://zabelie.com" },
  }, {}, { Buffer });
}
const requete = (url: string, host: string) => Object.assign(new Request(url, { headers: { host } }), { nextUrl: new URL(url), cookies: { get: () => undefined } });
test("W2 — le proxy exécuté : www → 308 vers l'apex, avant tout le reste", async () => {
  const resolus: string[] = [];
  const r = await proxyExecute(resolus).proxy(requete("https://www.zabelie.com/ht/boutik/atelier?ref=abc123", "www.zabelie.com"));
  assert.equal(r.status, 308);
  assert.equal(r.headers.get("location"), "https://zabelie.com/ht/boutik/atelier?ref=abc123");
  assert.equal(resolus.length, 0, "www.zabelie.com n'est jamais pris pour un domaine vendeur");
});
test("W3 — un domaine vendeur en www garde sa branche (résolution de boutique), sans 308", async () => {
  const resolus: string[] = [];
  const r = await proxyExecute(resolus).proxy(requete("https://www.boutik.ht/", "www.boutik.ht"));
  assert.deepEqual(resolus, ["www.boutik.ht"], "la racine du domaine vendeur est résolue comme avant");
  assert.notEqual(r.status, 308);
  assert.equal(r.status, 404, "domaine inconnu (double) : vrai 404, comme avant");
});

/* ── B — lot 5 : la page boutique a SA description et SON aperçu ───────── */
async function metaBoutik(lang: string, bio: string | null) {
  const mod = loadRoute("app/boutik/[slug]/page.tsx", {
    "@/lib/creators": { getCreatorBySlug: async () => ({ displayName: "Atelye Lakay", bio }) },
    "@/lib/i18n-server": { getLang: async () => lang },
    "@/lib/langue-url": langueUrl,
    "@/lib/meta-page": metaPage,
    "@/lib/i18n": i18n,
    "@/lib/boutik-slug": boutikSlug,
    "@/components/boutique-vue": { BoutiqueVue: () => null },
    "react/jsx-runtime": jsxRuntime,
  });
  return JSON.parse(JSON.stringify(await mod.generateMetadata({ params: Promise.resolve({ slug: "atelye-lakay" }) })));
}
test("B1 — description tirée de la bio, nettoyée et bornée à 155 caractères", async () => {
  const bio = "Bijoux   faits main à Jacmel.\n\nPerles, calebasse et métal recyclé. ".repeat(6);
  const m = await metaBoutik("ht", bio);
  assert.ok(m.description.length <= 155, `${m.description.length} caractères`);
  assert.match(m.description, /^Bijoux faits main à Jacmel\. Perles/);
  assert.match(m.description, /…$/);
  assert.doesNotMatch(m.description, /\s{2}|\n/);
  assert.equal(m.openGraph.description, m.description);
  assert.equal(m.openGraph.url, "/ht/boutik/atelye-lakay", "l'aperçu pointe la canonique");
  assert.equal(m.openGraph.locale, "ht_HT");
  assert.equal(m.twitter.card, "summary_large_image");
  assert.equal(m.openGraph.images, undefined, "l'image du dossier (vitrine du vendeur) ne doit pas être masquée par l'image générique");
});
test("B2 — sans bio : phrase localisée qui nomme le vendeur, jamais la description générique du site", async () => {
  const fr = (await metaBoutik("fr", "   ")).description;
  const ht = (await metaBoutik("ht", null)).description;
  for (const d of [fr, ht]) assert.match(d, /Atelye Lakay/);
  assert.notEqual(fr, ht, "le kreyòl est traduit, pas recopié");
  assert.equal(fr, i18n.t("fr", "meta.boutik.description", { name: "Atelye Lakay" }));
  assert.equal(ht, i18n.t("ht", "meta.boutik.description", { name: "Atelye Lakay" }));
});
test("B3 — /boutik/<slug> a son opengraph-image, qui partage le rendu de /createur/<id>", () => {
  assert.match(lire("app/boutik/[slug]/opengraph-image.tsx"), /return imageBoutique\(slugValide\(slug\) \? await getCreatorBySlug\(slug\)\.catch\(\(\) => null\) : null\);/);
  assert.match(lire("app/createur/[id]/opengraph-image.tsx"), /return imageBoutique\(await getCreator\(id\)\.catch\(\(\) => null\)\);/);
  assert.doesNotMatch(lire("app/createur/[id]/opengraph-image.tsx"), /new ImageResponse/, "une seule copie du rendu");
});

/* ── F — lot 6 : BreadcrumbList, une fonction partagée ─────────────────── */
type Fil = { "@type": string; itemListElement: { "@type": string; position: number; name: string; item: string }[] };
const chemins = (fil: Fil) => fil.itemListElement.map((e) => new URL(e.item).pathname + new URL(e.item).search);

test("F1 — jsonLdFilAriane : positions, URLs absolues = canoniques de la langue servie", () => {
  const etapes = [
    { nom: "Akèy", chemin: "/" },
    { nom: "Auto & Moto", chemin: catalogueCanonical({ cat: "Auto & Moto" }) },
    { nom: "Kasav", chemin: "/produit/kasav" },
  ];
  const ht = jsonLdFilAriane(etapes, "ht") as Fil;
  assert.equal(ht["@type"], "BreadcrumbList");
  assert.deepEqual(ht.itemListElement.map((e) => e.position), [1, 2, 3]);
  assert.deepEqual(ht.itemListElement.map((e) => e.name), ["Akèy", "Auto & Moto", "Kasav"]);
  assert.deepEqual(chemins(ht), ["/ht", "/ht/catalogue?cat=Auto+%26+Moto", "/ht/produit/kasav"]);
  for (const e of ht.itemListElement) assert.match(e.item, /^https?:\/\/[^/]+\//, "URL absolue");
  // Servie en en/es : la canonique est le français, comme la balise de la page.
  assert.deepEqual(chemins(jsonLdFilAriane(etapes, "en") as Fil), ["/fr", "/fr/catalogue?cat=Auto+%26+Moto", "/fr/produit/kasav"]);
  // Un chemin déjà propre à une langue (guides) passe tel quel.
  assert.deepEqual(chemins(jsonLdFilAriane([{ nom: "Gid", chemin: "/guides/ht/acheter-en-haiti" }], "ht") as Fil), ["/guides/ht/acheter-en-haiti"]);
});

test("F2 — la boutique rend son fil (exécutée) : Accueil > boutique", async () => {
  const mod = loadRoute("app/boutik/[slug]/page.tsx", {
    "@/lib/creators": { getCreatorBySlug: async () => ({ displayName: "Atelye Lakay", bio: null }) },
    "@/lib/i18n-server": { getLang: async () => "ht" },
    "@/lib/langue-url": langueUrl,
    "@/lib/meta-page": metaPage,
    "@/lib/i18n": i18n,
    "@/lib/boutik-slug": boutikSlug,
    "@/lib/jsonld-fil-ariane": filAriane,
    "next/headers": { headers: async () => new Headers({ "x-zabelie-nonce": "n0nce" }) },
    "next/navigation": { notFound: () => { throw new Error("404"); } },
    "@/components/boutique-vue": { BoutiqueVue: () => null },
    "react/jsx-runtime": jsxRuntime,
  });
  const html = renderToStaticMarkup(await mod.default({ params: Promise.resolve({ slug: "atelye-lakay" }) }) as unknown as React.ReactElement);
  const script = /<script nonce="n0nce" type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(html);
  assert.ok(script, "script JSON-LD avec nonce absent");
  const fil = JSON.parse(script[1]) as Fil;
  assert.deepEqual(fil.itemListElement.map((e) => e.name), [i18n.t("ht", "nav.home"), "Atelye Lakay"]);
  assert.deepEqual(chemins(fil), ["/ht", "/ht/boutik/atelye-lakay"]);
});

test("F3 — fiche produit, catalogue filtré, guides : le fil est construit par la fonction partagée, puis rendu", () => {
  const rendu = /<script nonce=\{\(await headers\(\)\)\.get\("x-zabelie-nonce"\) \?\? undefined\} type="application\/ld\+json" dangerouslySetInnerHTML=\{\{ __html: jsonLdTexte\(filAriane\) \}\} \/>/;
  const produit = lire("app/produit/[slug]/page.tsx");
  assert.match(produit, /const filAriane = jsonLdFilAriane\(\[\s*\{ nom: t\(lang, "nav\.home"\), chemin: "\/" \},\s*\.\.\.\(product\.category \? \[\{ nom: product\.category, chemin: catalogueCanonical\(\{ cat: product\.category \}\) \}\] : \[\]\),\s*\{ nom: product\.title, chemin: `\/produit\/\$\{product\.slug\}` \},\s*\], lang\);/);
  assert.match(produit, rendu);
  const catalogue = lire("app/catalogue/page.tsx");
  assert.match(catalogue, /const filAriane = selection \|\| rayonActif \? jsonLdFilAriane\(\[/);
  assert.match(catalogue, /\.\.\.\(rayonActif \? \[\{ nom: rayonActif, chemin: catalogueCanonical\(\{ univers: universe \?\? undefined, cat: rayonActif \}\) \}\] : \[\]\),/);
  assert.match(catalogue, /\{filAriane && <script nonce=\{\(await headers\(\)\)\.get\("x-zabelie-nonce"\) \?\? undefined\} type="application\/ld\+json" dangerouslySetInnerHTML=\{\{ __html: jsonLdTexte\(filAriane\) \}\} \/>\}/);
  const guide = lire("app/guides/[lang]/[slug]/page.tsx");
  assert.match(guide, /\{ nom: t\(lang, guide\.title\), chemin: guideMeta\(lang, guide\.slug\)\.alternates\.canonical \},/);
  assert.match(guide, rendu);
  assert.match(lire("app/guides/[lang]/page.tsx"), rendu);
  // Une seule fonction : aucune page ne fabrique son BreadcrumbList à la main.
  for (const f of ["app/produit/[slug]/page.tsx", "app/catalogue/page.tsx", "app/boutik/[slug]/page.tsx", "app/guides/[lang]/page.tsx", "app/guides/[lang]/[slug]/page.tsx"]) {
    assert.doesNotMatch(lire(f), /"BreadcrumbList"/, `${f} fabrique son propre BreadcrumbList`);
  }
});
