import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  etatStripe,
  getKobaraAvailability,
  getMonCashAvailability,
  getStripeAvailability,
  kobaraProposable,
  monCashDirectProposable,
  stripeProposable,
} from "../lib/payment-availability";
import { isStripeEnabled } from "../lib/stripe-config";
import { DICT, LANGS } from "../lib/i18n";

/**
 * UNE SEULE SOURCE DE VÉRITÉ PAR RAIL, EN PRODUCTION (décision du porteur,
 * 2026-11-28).
 *
 * Mesuré sur zabelie.com : l'accueil, le pied de page et `/recharges` disaient
 * « MonCash en phase de test : aucun paiement réel » et « NatCash (bientôt) »,
 * pendant que la fiche produit rendait trois boutons actifs. Les libellés
 * lisaient `getMonCashAvailability`/`getKobaraAvailability` ; les boutons et
 * le serveur lisaient autre chose (mode explicite quelconque, présence de deux
 * clés). Désormais, sur `VERCEL_ENV=production`, un rail n'est proposé et
 * accepté que si la disponibilité qui fait le libellé vaut « production ».
 * Hors production, rien ne change : les e2e tournent sans identifiants.
 */
const env = (e: Record<string, string>) => ({ NODE_ENV: "test", ...e }) as NodeJS.ProcessEnv;
const PROD = { VERCEL_ENV: "production" };
const MONCASH_ID = { MONCASH_CLIENT_ID: "id-de-test", MONCASH_CLIENT_SECRET: "secret-de-test" };
const KOBARA_LIVE = { KOBARA_MODE: "live", KOBARA_SECRET_KEY: "kbr_sk_live_fixture", KOBARA_WEBHOOK_SECRET: "fixture" };
const KOBARA_CLES_TEST = { KOBARA_SECRET_KEY: "kbr_sk_test_fixture", KOBARA_WEBHOOK_SECRET: "fixture" };

// ── MonCash direct ────────────────────────────────────────────────────────
test("MonCash direct, production + mode production : proposé, et le libellé dit « production »", () => {
  const e = env({ ...PROD, ...MONCASH_ID, MONCASH_MODE: "production" });
  assert.equal(getMonCashAvailability(e), "production");
  assert.equal(monCashDirectProposable(e), true);
});

test("MonCash direct, production + sandbox explicite : NI proposé NI accepté (le libellé dit « test »)", () => {
  const e = env({ ...PROD, ...MONCASH_ID, MONCASH_MODE: "sandbox" });
  assert.equal(getMonCashAvailability(e), "sandbox");
  assert.equal(monCashDirectProposable(e), false);
});

test("MonCash direct : en production, proposé ⇔ disponibilité directe « production », sur toute la grille", () => {
  const modes = [undefined, "", " ", "sandbox", "production", " PRODUCTION ", "prod"];
  const ids: Record<string, string>[] = [{}, MONCASH_ID, { MONCASH_CLIENT_ID: "id" }, { ...MONCASH_ID, MONCASH_CLIENT_SECRET: " " }];
  for (const mode of modes) for (const id of ids) {
    const e = env({ ...PROD, ...id, ...(mode === undefined ? {} : { MONCASH_MODE: mode }) });
    // Sans KOBARA_MONCASH, getMonCashAvailability EST la disponibilité directe.
    assert.equal(monCashDirectProposable(e), getMonCashAvailability(e) === "production", `mode=${mode} id=${JSON.stringify(id)}`);
  }
});

test("MonCash direct hors production : toujours proposé, sandbox compris (non-régression)", () => {
  for (const vercel of [undefined, "preview", "development", ""]) {
    const base: Record<string, string> = vercel === undefined ? {} : { VERCEL_ENV: vercel };
    for (const extra of [{}, { ...MONCASH_ID, MONCASH_MODE: "sandbox" }, { MONCASH_MODE: "n'importe quoi" }] as Record<string, string>[]) {
      assert.equal(monCashDirectProposable(env({ ...base, ...extra })), true, `VERCEL_ENV=${vercel} ${JSON.stringify(extra)}`);
    }
  }
});

// ── Kobara (NatCash, et MonCash via Kobara) ───────────────────────────────
test("Kobara, production + mode live : proposé, et le libellé dit « production »", () => {
  const e = env({ ...PROD, ...KOBARA_LIVE });
  assert.equal(getKobaraAvailability(e), "production");
  assert.equal(kobaraProposable(e), true);
  // MonCash via Kobara vit sous ce garde : il suit le même verdict.
  assert.equal(kobaraProposable(env({ ...PROD, ...KOBARA_LIVE, KOBARA_MONCASH: "true" })), true);
});

test("Kobara, production + clés présentes sans mode valide : refusé (les deux clés ne suffisent plus)", () => {
  const refus: Array<[string, Record<string, string>]> = [
    ["clés de test, KOBARA_MODE absent", { ...KOBARA_CLES_TEST }],
    ["clés de test, KOBARA_MODE=test", { ...KOBARA_CLES_TEST, KOBARA_MODE: "test" }],
    ["KOBARA_MODE vide", { ...KOBARA_LIVE, KOBARA_MODE: " " }],
    ["KOBARA_MODE invalide", { ...KOBARA_LIVE, KOBARA_MODE: "LIVE" }],
    ["live mais clé de test", { ...KOBARA_CLES_TEST, KOBARA_MODE: "live" }],
    ["live sans secret de webhook", { ...KOBARA_LIVE, KOBARA_WEBHOOK_SECRET: "" }],
    ["sandbox sur hôte dédié", { ...KOBARA_CLES_TEST, KOBARA_MODE: "test", KOBARA_API_BASE: "https://sandbox.kobara.example" }],
    ["rien de posé", {}],
  ];
  for (const [nom, e] of refus) {
    assert.notEqual(getKobaraAvailability(env({ ...PROD, ...e })), "production", `${nom} : la fixture doit bien être hors production`);
    assert.equal(kobaraProposable(env({ ...PROD, ...e })), false, nom);
    assert.equal(kobaraProposable(env({ ...PROD, ...e, KOBARA_MONCASH: "true" })), false, `${nom} (MonCash via Kobara)`);
  }
});

test("Kobara hors production : identique à l'ancien garde, les deux secrets suffisent (non-régression)", () => {
  for (const vercel of [undefined, "preview", "development", ""]) {
    const base: Record<string, string> = vercel === undefined ? {} : { VERCEL_ENV: vercel };
    assert.equal(kobaraProposable(env({ ...base, ...KOBARA_CLES_TEST })), true, `VERCEL_ENV=${vercel}, clés de test`);
    assert.equal(kobaraProposable(env({ ...base, ...KOBARA_LIVE })), true, `VERCEL_ENV=${vercel}, live`);
    assert.equal(kobaraProposable(env({ ...base })), false, `VERCEL_ENV=${vercel}, aucune clé`);
    assert.equal(kobaraProposable(env({ ...base, KOBARA_SECRET_KEY: "kbr_sk_test_x", KOBARA_WEBHOOK_SECRET: " " })), false, `VERCEL_ENV=${vercel}, webhook blanc`);
  }
});

// ── Stripe (carte, USD) ───────────────────────────────────────────────────
const STRIPE = { STRIPE_WEBHOOK_SECRET: "fixture", USD_HTG_RATE: "132" };
const STRIPE_LIVE = { ...STRIPE, STRIPE_SECRET_KEY: "sk_live_fixture" };
const STRIPE_TEST = { ...STRIPE, STRIPE_SECRET_KEY: "sk_test_fixture" };

test("Stripe, production + clé sk_live_ : proposé, et la pastille dit « Actif »", () => {
  const e = env({ ...PROD, ...STRIPE_LIVE });
  assert.equal(getStripeAvailability(e), "production");
  assert.equal(stripeProposable(e), true);
  assert.equal(etatStripe(e), "active");
});

test("Stripe, production + clé sk_test_ : NI proposé NI « Actif » (la pastille dit « En test »)", () => {
  const e = env({ ...PROD, ...STRIPE_TEST });
  assert.equal(isStripeEnabled(e), true, "la fixture est bien configurée : seul le mode la ferme");
  assert.equal(getStripeAvailability(e), "sandbox");
  assert.equal(stripeProposable(e), false);
  assert.equal(etatStripe(e), "test");
});

test("Stripe, production : refusé dès qu'un élément manque, même avec une clé sk_live_", () => {
  const refus: Array<[string, Record<string, string>]> = [
    ["rien de posé", {}],
    ["sans clé secrète", { ...STRIPE }],
    ["clé blanche", { ...STRIPE, STRIPE_SECRET_KEY: "  " }],
    ["live sans secret de webhook", { ...STRIPE_LIVE, STRIPE_WEBHOOK_SECRET: "" }],
    ["live sans taux", { ...STRIPE_LIVE, USD_HTG_RATE: "" }],
    ["live, taux nul", { ...STRIPE_LIVE, USD_HTG_RATE: "0" }],
    ["clé restreinte rk_live_", { ...STRIPE, STRIPE_SECRET_KEY: "rk_live_fixture" }],
    ["sk_live_ pas en tête", { ...STRIPE, STRIPE_SECRET_KEY: "x_sk_live_fixture" }],
  ];
  for (const [nom, e] of refus) {
    assert.equal(stripeProposable(env({ ...PROD, ...e })), false, nom);
    assert.notEqual(etatStripe(env({ ...PROD, ...e })), "active", `${nom} : pastille`);
  }
  // Espaces autour d'une vraie clé live : même lecture que `isStripeEnabled` (trim).
  assert.equal(stripeProposable(env({ ...PROD, ...STRIPE, STRIPE_SECRET_KEY: " sk_live_fixture " })), true);
});

test("Stripe hors production : identique à l'ancien garde isStripeEnabled, pastille comprise (non-régression)", () => {
  const grille: Record<string, string>[] = [{}, STRIPE_TEST, STRIPE_LIVE, { ...STRIPE_TEST, USD_HTG_RATE: "0" }, { ...STRIPE_TEST, STRIPE_WEBHOOK_SECRET: " " }, { ...STRIPE }];
  for (const vercel of [undefined, "preview", "development", ""]) {
    const base: Record<string, string> = vercel === undefined ? {} : { VERCEL_ENV: vercel };
    for (const extra of grille) {
      const e = env({ ...base, ...extra });
      assert.equal(stripeProposable(e), isStripeEnabled(e), `VERCEL_ENV=${vercel} ${JSON.stringify(extra)}`);
      assert.equal(etatStripe(e), isStripeEnabled(e) ? "active" : "soon", `pastille, VERCEL_ENV=${vercel} ${JSON.stringify(extra)}`);
    }
  }
  // Témoin : une clé de test hors production reste proposée.
  assert.equal(stripeProposable(env({ VERCEL_ENV: "preview", ...STRIPE_TEST })), true);
});

// ── Les quatre points d'appel lisent la MÊME fonction ─────────────────────
/* Ce qui COMMANDE, pas ce qui est produit : on ancre sur la condition qui
 * construit le bouton ou qui rend le verdict du serveur, avec sa cible. Et on
 * interdit le retour de l'ancien garde (`isKobaraEnabled`) dans ces fichiers,
 * importé ou appelé : un bouton Kobara rendu par lui échapperait à la décision. */
const sansCommentaires = (s: string) =>
  s.replace(/\{\/\*[\s\S]*?\*\/\}/g, "").replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1");
const lire = (f: string) => sansCommentaires(readFileSync(f, "utf8"));

const FICHE = "app/produit/[slug]/page.tsx";
const PANIER = "app/panier/page.tsx";
const CHECKOUT = "app/api/checkout/route.ts";
const PAYER = "app/api/panier/payer/route.ts";
const IMPORT = /import \{[^}]*\bkobaraProposable\b[^}]*\bmonCashDirectProposable\b[^}]*\} from "@\/lib\/payment-availability";/;

test("les quatre points d'appel importent les deux décisions de lib/payment-availability.ts, et plus isKobaraEnabled", () => {
  for (const f of [FICHE, PANIER, CHECKOUT, PAYER]) {
    const src = lire(f);
    assert.match(src, IMPORT, `${f} : import des deux décisions introuvable`);
    assert.doesNotMatch(src, /\bisKobaraEnabled\b/, `${f} : l'ancien garde Kobara (deux clés seules) est revenu`);
  }
});

test("les quatre points d'appel importent stripeProposable, et plus isStripeEnabled", () => {
  for (const f of [FICHE, PANIER, CHECKOUT, PAYER]) {
    const src = lire(f);
    assert.match(src, /import \{[^}]*\bstripeProposable\b[^}]*\} from "@\/lib\/payment-availability";/, `${f} : import de stripeProposable introuvable`);
    assert.doesNotMatch(src, /\bisStripeEnabled\b/, `${f} : l'ancien garde Stripe (présence des clés seule) est revenu`);
  }
});

test("Stripe : le bouton de la fiche et du panier ne naît que sous stripeProposable()", () => {
  const fiche = lire(FICHE);
  assert.match(fiche, /if \(stripeProposable\(\)\) \{\s*options\.push\(\{ rail: "stripe",/);
  assert.equal((fiche.match(/rail: "stripe"/g) ?? []).length, 1, "un second bouton Stripe échapperait au garde");
  const panier = lire(PANIER);
  assert.match(panier, /if \(stripeProposable\(\) && Number\.isFinite\(rate\) && rate > 0\) \{[\s\S]{0,200}options\.push\(\{ rail: "stripe",/);
  assert.equal((panier.match(/rail: "stripe"/g) ?? []).length, 1);
});

test("Stripe : railEnabled du checkout REND stripeProposable()", () => {
  assert.match(lire(CHECKOUT), /function railEnabled\(rail: Rail\): boolean \{\s*if \(rail === "stripe"\) return stripeProposable\(\);/);
});

test("libellés publics de Stripe : pied de page, /recharges et /ouvrir-ma-boutique lisent la même décision", () => {
  assert.match(lire("components/site-footer.tsx"), /nom: t\(lang, "footer\.pay\.card"\), etat: etatStripe\(\) \}/);
  assert.match(lire("app/recharges/page.tsx"), /\{stripeProposable\(\) \? t\(lang, "footer\.stripe"\) : t\(lang, "footer\.stripe\.pending"\)\}/);
  assert.match(lire("app/ouvrir-ma-boutique/page.tsx"), /t\(lang, stripeProposable\(\) \? "footer\.pay\.active" : "footer\.pay\.soon"\)/);
  for (const f of ["components/site-footer.tsx", "app/recharges/page.tsx", "app/ouvrir-ma-boutique/page.tsx"]) {
    assert.doesNotMatch(lire(f), /\bisStripeEnabled\b/, `${f} : un libellé lirait encore la présence des clés seule`);
  }
});

test("fiche sans aucun rail : message générique, et plus « MonCash indisponible »", () => {
  const fiche = lire(FICHE);
  assert.match(fiche, /\{aucunRail \? <MessageErreur>\{t\(lang, "availability\.payment\.closed"\)\}<\/MessageErreur> : \(/);
  assert.doesNotMatch(fiche, /availability\.moncash\.unavailable/);
});

test("fiche : les boutons Kobara (NatCash et MonCash via Kobara) ne naissent que sous kobaraProposable()", () => {
  const src = lire(FICHE);
  assert.match(src, /if \(kobaraProposable\(\)\) \{\s*options\.push\(\{\s*rail: "kobara",\s*kobaraProvider: "natcash",[\s\S]{0,200}if \(process\.env\.KOBARA_MONCASH\?\.trim\(\) === "true"\) \{\s*options\.push\(\{\s*rail: "kobara",\s*kobaraProvider: "moncash",/);
  assert.equal((src.match(/rail: "kobara"/g) ?? []).length, 2, "un troisième bouton Kobara échapperait au garde");
  assert.match(src, /if \(monCashDirectProposable\(\)\) \{\s*options\.push\(\{ rail: "moncash",/);
});

test("panier : mêmes gardes, mêmes boutons", () => {
  const src = lire(PANIER);
  assert.match(src, /if \(kobaraProposable\(\)\) \{\s*options\.push\(\{ rail: "kobara", kobaraProvider: "natcash",[\s\S]{0,200}if \(process\.env\.KOBARA_MONCASH\?\.trim\(\) === "true"\) \{\s*options\.push\(\{ rail: "kobara", kobaraProvider: "moncash",/);
  assert.equal((src.match(/rail: "kobara"/g) ?? []).length, 2);
  assert.match(src, /if \(monCashDirectProposable\(\)\) options\.push\(\{ rail: "moncash",/);
});

test("checkout : railEnabled REND kobaraProposable(), et le garde MonCash refuse avec monCashDirectProposable()", () => {
  const src = lire(CHECKOUT);
  assert.match(src, /function railEnabled\(rail: Rail\): boolean \{[\s\S]{0,200}if \(rail === "kobara"\) return kobaraProposable\(\);/);
  assert.match(src, /if \(!railEnabled\(rail\)\) \{\s*return NextResponse\.json\(\s*\{ error: t\(lang, "api\.rail\.unavailable"\) \},\s*\{ status: 422 \}/);
  assert.match(src, /if \(rail === "moncash" && finalPriceHtg > 0 && !monCashDirectProposable\(\)\) \{\s*return NextResponse\.json\(/);
});

test("paiement groupé : railOuvert REND les trois mêmes fonctions", () => {
  const src = lire(PAYER);
  assert.match(src, /function railOuvert\(rail: RailGroupe\): boolean \{\s*if \(rail === "stripe"\) return stripeProposable\(\);\s*if \(rail === "kobara"\) return kobaraProposable\(\);\s*return monCashDirectProposable\(\);\s*\}/);
  assert.match(src, /!railOuvert\(rail\)\) \{\s*return NextResponse\.json\(\{ error: t\(lang, "api\.rail\.unavailable"\) \}, \{ status: 422 \}\);/);
});

test("le message générique existe dans les quatre langues et ne nomme aucun rail", () => {
  for (const lang of LANGS) {
    const m = DICT[lang]["availability.payment.closed"];
    assert.ok(m?.trim(), `${lang} : message absent`);
    assert.match(m, /Zabelie/, `${lang} : le message dit où le paiement n'est pas ouvert`);
    assert.doesNotMatch(m, /moncash|natcash|kobara|stripe|zelle/i, `${lang} : le message générique ne nomme pas un seul rail`);
  }
});
