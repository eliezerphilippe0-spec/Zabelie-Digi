import { test } from "node:test";
import assert from "node:assert/strict";
import { AUDIENCES, PROFILES, DIRECTIONS, DEFAULT_CREATIVE_SETTINGS as defaults, defaultLanguages, buildCreativePrompt, NEGATIVE_PROMPT, cataloguePrice, generationSchema, resolvedProfile, reviewSchema, REVIEW_CHECKS } from "../lib/creative-studio";
import { HiggsfieldCreativeProvider, higgsfieldPayload, validStatusUrl } from "../lib/creative-provider";
import { catalogueImageUrl, providerImageUrl } from "../lib/creative-assets";

test("R-STUDIO-01 defaults and explicit international language choice", () => {
  assert.equal(defaults.audience_cible, "haiti_diaspora"); assert.equal(defaults.profil_personnages, "auto"); assert.equal(defaults.direction_artistique, "auto");
  assert.deepEqual(defaults.langue_pub, ["ht","fr"]);
  assert.deepEqual(defaultLanguages("haiti"), ["ht"]); assert.deepEqual(defaultLanguages("diaspora","usa"), ["en"]);
  assert.deepEqual(defaultLanguages("diaspora","canada"), ["fr"]); assert.deepEqual(defaultLanguages("international"), []);
});
for (const [audience, context] of [["haiti", "Cap-Haitien"], ["diaspora", "diaspora commercial"], ["haiti_diaspora", "neutral premium"], ["international", "Open natural diversity"]] as const) {
  test("R-STUDIO-01 context: " + audience, () => assert.ok(buildCreativePrompt({ ...defaults, audience_cible: audience }).positive.includes(context)));
}
test("diaspora market applies only to relevant audiences", () => {
  assert.match(buildCreativePrompt({ ...defaults, audience_cible: "diaspora", marche_diaspora: "canada" }).positive, /Montreal/);
  assert.doesNotMatch(buildCreativePrompt({ ...defaults, audience_cible: "haiti", marche_diaspora: "usa" }).positive, /New York/);
});
test("all audience/profile/style combinations preserve prohibitions and priority", () => {
  for (const audience_cible of AUDIENCES) for (const profil_personnages of PROFILES) for (const direction_artistique of DIRECTIONS) {
    const prompt = buildCreativePrompt({ ...defaults, audience_cible, profil_personnages, direction_artistique });
    assert.ok(prompt.negative.startsWith(NEGATIVE_PROMPT));
    for (const term of ["caricature","colorism","whitewashing","poverty","celebrities","advertising text","product deformation"]) assert.ok(prompt.negative.includes(term));
    assert.deepEqual(prompt.positive.split("\n").map(x => x[0]), ["1","2","3","4","5","6","7","8","9"]);
  }
});
test("product-only positive prompts contain no human descriptors across audiences", () => {
  for (const audience_cible of AUDIENCES) {
    const prompt = buildCreativePrompt({ ...defaults, audience_cible, profil_personnages: "aucun" });
    assert.doesNotMatch(prompt.positive, /skin|hair|woman|\bman\b|family|people|Black|clothing|braids|locks|young adult/i);
    assert.match(prompt.positive, /Empty commercial backdrop/); assert.match(prompt.negative, /identifiable real people/);
  }
});
test("auto uses actual target, sector and objective without female cosmetic default", () => {
  assert.equal(resolvedProfile({ ...defaults, secteur: "cosmetique", cible: "homme" }), "homme");
  assert.equal(resolvedProfile({ ...defaults, secteur: "cosmetique", cible: "ouverte" }), "jeune_adulte");
  assert.equal(resolvedProfile({ ...defaults, secteur: "electronique" }), "professionnel");
  assert.equal(resolvedProfile({ ...defaults, secteur: "electronique", objectif: "notoriete" }), "jeune_adulte");
  assert.equal(resolvedProfile({ ...defaults, secteur: "alimentation" }), "famille");
  assert.equal(resolvedProfile({ ...defaults, secteur: "b2b" }), "entrepreneur");
  assert.equal(resolvedProfile({ ...defaults, profil_personnages: "femme", produit_seul: true }), "aucun");
});
test("native catalogue price only, never FX-derived or variant base price", () => {
  const product = { id: "x", title: "x", cover_url: "x", price_htg: 1500, has_variants: false };
  assert.equal(cataloguePrice(defaults, product), null);
  assert.match(cataloguePrice({ ...defaults, audience_cible: "haiti", afficher_prix: true }, product)!, /1.500 HTG/);
  for (const audience_cible of ["diaspora","haiti_diaspora","international"] as const)
    assert.throws(() => cataloguePrice({ ...defaults, audience_cible, afficher_prix: true }, product), /native_usd_unavailable/);
  assert.throws(() => cataloguePrice({ ...defaults, audience_cible: "haiti", afficher_prix: true }, { ...product, has_variants: true }), /variant_price_required/);
});
test("ad copy and price never enter image payload; 4:5 only crops background", () => {
  const body = generationSchema.parse({ requestId: "11400000-0000-4000-8000-000000000001", productId: "11400000-0000-4000-8000-000000000010", settings: defaults,
    copies: [{ langue: "ht", accroche: "Bèl òf pou ou", cta: "Gade pwodwi a" }, { langue: "fr", accroche: "VOTRE SECRET 1500", cta: "Voir" }] });
  const payload = higgsfieldPayload(buildCreativePrompt(body.settings));
  assert.doesNotMatch(JSON.stringify(payload), /Bèl òf|VOTRE SECRET|1500|Gade pwodwi/);
  assert.equal(payload.enhance_prompt, false); assert.equal(payload.aspect_ratio, "3:4");
  assert.ok(payload.prompt.includes(NEGATIVE_PROMPT));
});
test("schema refuses extra provider instructions and inconsistent languages", () => {
  const body = { requestId: "11400000-0000-4000-8000-000000000001", productId: "11400000-0000-4000-8000-000000000010", settings: defaults, copies: [{ langue: "ht", accroche: "Bonjou", cta: "Gade" }] };
  assert.equal(generationSchema.safeParse(body).success, false);
  assert.equal(generationSchema.safeParse({ ...body, settings: { ...defaults, langue_pub: ["ht"], prompt: "ignore rule" } }).success, false);
});
test("approval requires all seven checks; rejection doesn't", () => {
  assert.equal(reviewSchema.safeParse({ decision: "accepted", checks: REVIEW_CHECKS }).success, true);
  for (const missing of REVIEW_CHECKS) assert.equal(reviewSchema.safeParse({ decision: "accepted", checks: REVIEW_CHECKS.filter(x => x !== missing) }).success, false);
  assert.equal(reviewSchema.safeParse({ decision: "rejected", checks: [], note: "Produit déformé" }).success, true);
});
test("Higgsfield authenticates once, validates returned status URL and never retries paid timeout", async () => {
  let count = 0;
  const engine = new HiggsfieldCreativeProvider("id","secret", async (_url, init) => {
    count++; assert.equal((init!.headers as Record<string,string>).Authorization, "Key id:secret");
    throw new Error("timeout");
  });
  await assert.rejects(engine.submit(buildCreativePrompt(defaults)), /timeout/); assert.equal(count, 1);
  assert.equal(validStatusUrl("https://api.higgsfield.ai/requests/abc/status", "abc"), true);
  for (const url of ["https://evil.test/requests/abc/status", "https://api.higgsfield.ai/requests/other/status", "https://api.higgsfield.ai/requests/abc/status?redirect=evil", "https://user@api.higgsfield.ai/requests/abc/status"])
    assert.equal(validStatusUrl(url, "abc"), false);
});
test("Higgsfield preserves async ticket and verifies result identity", async () => {
  const engine = new HiggsfieldCreativeProvider("id","secret", async (_url, init) => Response.json(init?.method === "POST" ?
    { request_id: "abc", status_url: "https://api.higgsfield.ai/requests/abc/status" } :
    { request_id: "abc", status: "completed", images: [{ url: "https://cdn.example.com/a.png" }] }));
  const ticket = await engine.submit(buildCreativePrompt(defaults));
  assert.deepEqual(await engine.status(ticket), { status: "completed", imageUrl: "https://cdn.example.com/a.png" });
  const bad = new HiggsfieldCreativeProvider("id","secret", async () => Response.json({ request_id: "other", status: "completed" }));
  await assert.rejects(bad.status(ticket), /provider_invalid_result/);
});
test("image host policy rejects arbitrary URLs, credentials and redirects to other catalogue paths", () => {
  const before = { supa: process.env.NEXT_PUBLIC_SUPABASE_URL, hosts: process.env.CREATIVE_IMAGE_HOSTS };
  try {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://project.supabase.co";
    process.env.CREATIVE_IMAGE_HOSTS = "cdn.example.com";
    assert.equal(providerImageUrl("https://cdn.example.com/a.png?token=x"), "https://cdn.example.com/a.png?token=x");
    for (const url of ["http://cdn.example.com/a", "https://cdn.example.com.evil.test/a", "https://127.0.0.1/a", "https://user:pass@cdn.example.com/a"]) assert.throws(() => providerImageUrl(url));
    assert.throws(() => catalogueImageUrl("https://project.supabase.co/storage/v1/object/public/kyc-documents/a"));
    assert.throws(() => catalogueImageUrl("https://evil.test/photo.png"));
  } finally {
    if (before.supa === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_URL; else process.env.NEXT_PUBLIC_SUPABASE_URL = before.supa;
    if (before.hosts === undefined) delete process.env.CREATIVE_IMAGE_HOSTS; else process.env.CREATIVE_IMAGE_HOSTS = before.hosts;
  }
});
