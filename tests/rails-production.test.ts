import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  getKobaraAvailability,
  getMonCashAvailability,
  kobaraProposable,
  monCashDirectProposable,
} from "../lib/payment-availability";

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

test("paiement groupé : railOuvert REND les deux mêmes fonctions", () => {
  const src = lire(PAYER);
  assert.match(src, /function railOuvert\(rail: RailGroupe\): boolean \{\s*if \(rail === "stripe"\) return isStripeEnabled\(\);\s*if \(rail === "kobara"\) return kobaraProposable\(\);\s*return monCashDirectProposable\(\);\s*\}/);
  assert.match(src, /!railOuvert\(rail\)\) \{\s*return NextResponse\.json\(\{ error: t\(lang, "api\.rail\.unavailable"\) \}, \{ status: 422 \}\);/);
});
