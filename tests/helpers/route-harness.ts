import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";
import { secretEgal } from "../../lib/secret-egal";
import { estOffreEssai, SLUG_ESSAI } from "../../lib/offre-essai";
import { kobaraProposable, monCashDirectProposable, paiementEnLigneProposable, stripeProposable } from "../../lib/payment-availability";

/** Execute the real route with explicit I/O doubles; no network or database writes. */
export function loadRoute(file: string, overrides: Record<string, unknown>, env: Record<string, string> = {}, globals: Record<string, unknown> = {}) {
  const source = readFileSync(file, "utf8");
  const stubs: Record<string, unknown> = Object.fromEntries(
    [...source.matchAll(/from\s+"([^"]+)"/g)].map(m => [m[1], {}]),
  );
  Object.assign(stubs, {
    "next/server": { NextResponse: { json: Response.json } },
    "@/lib/i18n-server": { getLang: async () => "fr" },
    "@/lib/i18n": { t: (_lang: string, key: string) => key },
    // Pure : la vraie comparaison en temps constant (docs/78 L3), jamais un double.
    "@/lib/secret-egal": { secretEgal },
    "@/lib/offre-essai": { estOffreEssai, SLUG_ESSAI },
    // Pure, elle aussi : le VRAI garde MonCash (audit P0-2), lu sur l'environnement
    // donné à la route. Un double « toujours vrai » aurait rendu le garde invisible
    // à tous les tests de checkout ; ici une route chargée avec
    // `VERCEL_ENV: "production"` et sans identifiants est réellement refusée.
    // Idem pour Kobara et Stripe (2026-11-28) : le vrai garde, sur l'environnement de la route.
    "@/lib/payment-availability": {
      paiementEnLigneProposable: () => paiementEnLigneProposable(env as NodeJS.ProcessEnv),
      monCashDirectProposable: () => monCashDirectProposable(env as NodeJS.ProcessEnv),
      kobaraProposable: () => kobaraProposable(env as NodeJS.ProcessEnv),
      stripeProposable: () => stripeProposable(env as NodeJS.ProcessEnv),
    },
    // Compte actif par défaut ; un test de suspension le remplace explicitement.
    "@/lib/auth": { requireActiveAccount: async () => null },
    "@/lib/api-erreur": {
      erreurTraduite: async (cle: string, status: number) => Response.json({ error: cle }, { status }),
    },
  }, overrides);
  /* `echecBase` (docs/78 L4) rend la phrase de `erreurTraduite` : un double qui ne
     fournit que `erreurTraduite` reçoit la même délégation qu'en production. */
  const erreurs = stubs["@/lib/api-erreur"] as Record<string, unknown>;
  if (typeof erreurs.erreurTraduite === "function" && !("echecBase" in erreurs)) {
    const traduite = erreurs.erreurTraduite as (cle: string, status: number) => Promise<Response>;
    stubs["@/lib/api-erreur"] = { ...erreurs, echecBase: (_route: string, _error: unknown, cle: string, status: number) => traduite(cle, status) };
  }
  const code = ts.transpileModule(source, {
    fileName: file,
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
  }).outputText;
  const routeModule = { exports: {} };
  vm.runInNewContext(code, {
    module: routeModule, exports: routeModule.exports, console, process: { env },
    URL, Request, Headers, Response, File, FormData, crypto, AbortController, setTimeout, clearTimeout,
    ...globals,
    require(name: string) {
      if (name in stubs) return stubs[name];
      throw new Error("Unexpected dependency " + name);
    },
  }, { filename: file });
  return routeModule.exports as Record<string, (...args: unknown[]) => Promise<Response>>;
}

export type Query = { table: string; steps: [string, unknown[]][] };
/** Awaitable PostgREST double recording query shape and writes. */
export function database(resolve: (query: Query) => unknown) {
  const queries: Query[] = [];
  return {
    queries,
    from(table: string) {
      const query: Query = { table, steps: [] };
      queries.push(query);
      const chain: unknown = new Proxy({}, {
        get(_target, method: string) {
          if (method === "then") return (yes: (value: unknown) => unknown, no: (error: unknown) => unknown) =>
            Promise.resolve().then(() => resolve(query)).then(yes, no);
          return (...args: unknown[]) => { query.steps.push([method, args]); return chain; };
        },
      });
      return chain;
    },
  };
}
