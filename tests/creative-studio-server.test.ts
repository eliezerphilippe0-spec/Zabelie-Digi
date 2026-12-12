import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";
import * as rules from "../lib/creative-studio";
import { database, loadRoute } from "./helpers/route-harness";
const OWNER = "11400000-0000-4000-8000-000000000001", OTHER = "11400000-0000-4000-8000-000000000002";
const ID = "11400000-0000-4000-8000-000000000020", PRODUCT = "11400000-0000-4000-8000-000000000010";
const product = { id: PRODUCT, title: "Fixture", price_htg: 1500, cover_url: "https://fixture.supabase.co/photo.png", has_variants: false };
const input = { requestId: ID, productId: PRODUCT, settings: rules.DEFAULT_CREATIVE_SETTINGS, copies: [{ langue: "ht", accroche: "Bèl pwodwi", cta: "Gade" }, { langue: "fr", accroche: "Découvrez", cta: "Voir" }] };
type Row = Record<string, unknown>;
function setup(options: { timeout?: boolean; wrongProduct?: boolean; initial?: Row; changed?: boolean } = {}) {
  let row: Row | undefined = options.initial, submissions = 0, reserves = 0, reviews = 0;
  const db = database(query => {
    const eq = (key: string) => query.steps.find(([m, a]) => m === "eq" && a[0] === key)?.[1][1];
    const update = query.steps.find(([m]) => m === "update");
    if (query.table === "products") return { data: options.wrongProduct || eq("seller_id") !== OWNER ? null : { ...product, ...(options.changed ? { title: "Changed" } : {}) }, error: null };
    if (query.table === "zabelie_product_variants") return { data: [], error: null };
    if (query.table === "zabelie_creative_jobs") {
      const owned = row && row.owner_id === eq("owner_id") && row.id === eq("id");
      if (owned && update) row = { ...row, ...update[1][0] as Row };
      return { data: owned ? { ...row } : null, error: null };
    }
    throw new Error("unexpected table");
  });
  const admin = { ...db, rpc: async (name: string, args: Record<string, unknown>) => {
    if (name === "zabelie_creative_reserve") { reserves++; if (row) return { data: false, error: null };
      row = { ...args.p_payload as Row, id: args.p_id, owner_id: args.p_owner, product_id: args.p_product,
        status: "submitting", asset_ready: false, decision: null, created_at: "2026-09-23", error_code: null };
      return { data: true, error: null };
    }
    if (name === "zabelie_creative_review") { reviews++; row = { ...row, decision: args.p_decision }; return { data: true, error: null }; }
    throw new Error("unexpected rpc");
  }, storage: { from: () => ({ upload: async () => ({ error: null }) }) } };
  const stubs: Record<string, unknown> = {
    "@/lib/supabase/admin": { createAdminClient: () => admin },
    "@/lib/creative-studio": rules,
    "@/lib/creative-provider": { HiggsfieldCreativeProvider: class {
      id = "fixture";
      async submit() { submissions++; if (options.timeout) throw new Error("timeout");
        return { requestId: "provider-id", statusUrl: "https://api.higgsfield.ai/requests/provider-id/status" }; }
    } },
    "@/lib/creative-assets": { catalogueImageUrl: (s: string) => s, providerImageUrl: (s: string) => s, readCreativeImage: async () => ({ bytes: new Uint8Array([1]), contentType: "image/png" }) },
    "@/lib/storage-buckets": { CREATIVE_BUCKET: "fixture" },
  };
  const code = ts.transpileModule(readFileSync("lib/creative-studio-server.ts","utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  const evaluatedModule = { exports: {} };
  vm.runInNewContext(code, { module: evaluatedModule, exports: evaluatedModule.exports, process: { env: { HF_API_KEY_ID: "fake", HF_API_KEY_SECRET: "fake", CREATIVE_IMAGE_HOSTS: "fixture" } },
    require: (name: string) => { if (!(name in stubs)) throw new Error(name); return stubs[name]; } });
  // The harness executes transpiled exports, with explicit I/O doubles.
  const service = evaluatedModule.exports as typeof import("../lib/creative-studio-server");
  return { service, admin: admin as unknown as Parameters<typeof service.createGeneration>[0], state: () => ({ row, submissions, reserves, reviews }), queries: db.queries };
}
test("server: a repeated generation id never resubmits paid work", async () => {
  const h = setup(); await h.service.createGeneration(h.admin, OWNER, input); await h.service.createGeneration(h.admin, OWNER, input);
  assert.equal(h.state().submissions, 1); assert.equal(h.state().reserves, 1);
  assert.equal(h.state().row?.status, "queued");
});
test("server: ambiguous provider submission stays unknown, including identical retry", async () => {
  const h = setup({ timeout: true });
  assert.equal((await h.service.createGeneration(h.admin, OWNER, input)).status, "unknown");
  await h.service.createGeneration(h.admin, OWNER, input);
  assert.equal(h.state().submissions, 1); assert.equal(h.state().row?.status, "unknown");
});
test("server: an unowned product cannot reserve quota or call the provider", async () => {
  const h = setup({ wrongProduct: true });
  await assert.rejects(h.service.createGeneration(h.admin, OWNER, input), /not_found/);
  assert.equal(h.state().submissions, 0); assert.equal(h.state().reserves, 0);
});
test("server: invalid copy languages and unavailable USD are rejected before provider", async () => {
  const h = setup();
  await assert.rejects(h.service.createGeneration(h.admin, OWNER, { ...input, copies: [] }), /invalid_request/);
  await assert.rejects(h.service.createGeneration(h.admin, OWNER, { ...input, settings: { ...input.settings, afficher_prix: true } }), /native_usd_unavailable/);
  assert.equal(h.state().submissions, 0);
});
test("server: changing text under a used id is a conflict", async () => {
  const h = setup(); await h.service.createGeneration(h.admin, OWNER, input);
  await assert.rejects(h.service.createGeneration(h.admin, OWNER, { ...input, copies: [{ ...input.copies[0], accroche: "Different" }, input.copies[1]] }), /request_conflict/);
  assert.equal(h.state().submissions, 1);
});
const complete = { id: ID, owner_id: OWNER, product_id: PRODUCT, product, copies: input.copies, settings: input.settings,
  price_label: null, status: "completed", asset_ready: true, decision: null, rule_version: rules.CREATIVE_RULE_VERSION };
test("server: unaccepted exports and other sellers are refused", async () => {
  const h = setup({ initial: complete });
  await assert.rejects(h.service.exportGeneration(h.admin, OWNER, ID), /review_required/);
  await assert.rejects(h.service.exportGeneration(h.admin, OTHER, ID), /not_found/);
  await assert.rejects(h.service.reviewGeneration(h.admin, OTHER, ID, { decision: "accepted", checks: rules.REVIEW_CHECKS }), /not_found/);
  assert.equal(h.state().reviews, 0);
});
test("server: a changed catalogue blocks acceptance and export", async () => {
  const h = setup({ initial: { ...complete, decision: "accepted" }, changed: true });
  await assert.rejects(h.service.exportGeneration(h.admin, OWNER, ID), /catalogue_changed/);
  await assert.rejects(h.service.reviewGeneration(h.admin, OWNER, ID, { decision: "accepted", checks: rules.REVIEW_CHECKS }), /catalogue_changed/);
  assert.equal(h.state().reviews, 0);
});
test("server: approval is journaled; public output excludes provider data", async () => {
  const h = setup({ initial: { ...complete, output_url: "SECRET_OUTPUT", provider_status_url: "SECRET_TICKET" } });
  await h.service.reviewGeneration(h.admin, OWNER, ID, { decision: "accepted", checks: rules.REVIEW_CHECKS });
  const result = await h.service.exportGeneration(h.admin, OWNER, ID);
  assert.equal(result.decision, "accepted"); assert.equal(h.state().reviews, 1);
  assert.doesNotMatch(JSON.stringify(result), /SECRET_/);
  assert.match(result.product.cover_url, /^\/api\/creative-studio\//);
});
test("API guard: unauthenticated, suspended and cross-origin mutations fail before work", async () => {
  class ErrorClass extends Error { constructor(public code: string, public status: number) { super(code); } }
  for (const [user, refusal, origin, status] of [
    [null, null, "https://zabelie.com", 401], [{ id: OWNER }, Response.json({}, { status: 403 }), "https://zabelie.com", 403],
    [{ id: OWNER }, null, "https://other.test", 403],
  ] as const) {
    let called = false;
    const route = loadRoute("lib/creative-api.ts", {
      "@/lib/supabase/server": { createClient: async () => ({ auth: { getUser: async () => ({ data: { user } }) } }) },
      "@/lib/supabase/admin": { createAdminClient: () => ({}) },
      "@/lib/auth": { requireActiveAccount: async () => refusal },
      "@/lib/zabelie-rate-limit": { rateLimit: async () => true },
      "@/lib/creative-studio-server": { CreativeError: ErrorClass },
    });
    const response = await route.creativeApi(new Request("https://zabelie.com/api/creative-studio", { method: "POST", headers: { origin } }), async () => { called = true; return Response.json({}); });
    assert.equal(response.status, status); assert.equal(called, false);
  }
});
