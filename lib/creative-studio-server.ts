import { createAdminClient } from "@/lib/supabase/admin";
import { buildCreativePrompt, cataloguePrice, CREATIVE_RULE_VERSION, generationSchema, reviewSchema, type CreativeJob, type CreativeProduct } from "@/lib/creative-studio";
import { HiggsfieldCreativeProvider } from "@/lib/creative-provider";
import { catalogueImageUrl, providerImageUrl, readCreativeImage } from "@/lib/creative-assets";
import { CREATIVE_BUCKET } from "@/lib/storage-buckets";
type Admin = ReturnType<typeof createAdminClient>;
type JobRow = CreativeJob & { owner_id: string; provider: string; provider_request_id: string | null; provider_status_url: string | null; output_url: string | null };
export class CreativeError extends Error {
  constructor(public code: string, public status = 409) { super(code); }
}
export function providerConfigured() { return !!(process.env.HF_API_KEY_ID && process.env.HF_API_KEY_SECRET && process.env.CREATIVE_IMAGE_HOSTS?.trim()); }
export function publicJob(row: JobRow): CreativeJob {
  return { id: row.id, product_id: row.product_id, settings: row.settings, copies: row.copies,
    product: { ...row.product, cover_url: "/api/creative-studio/" + row.id + "/media?kind=product" },
    price_label: row.price_label, status: row.status, decision: row.decision, created_at: row.created_at,
    rule_version: row.rule_version, asset_ready: row.asset_ready, error_code: row.error_code };
}
export async function ownJob(admin: Admin, owner: string, id: string): Promise<JobRow> {
  const { data, error } = await admin.from("zabelie_creative_jobs").select("*").eq("id", id).eq("owner_id", owner).maybeSingle();
  if (error) throw new CreativeError("unavailable", 503);
  if (!data) throw new CreativeError("not_found", 404);
  return data as JobRow;
}
export async function ownProduct(admin: Admin, owner: string, id: string): Promise<CreativeProduct> {
  const { data, error } = await admin.from("products").select("id,title,cover_url,price_htg").eq("id", id).eq("seller_id", owner).neq("status", "archived").maybeSingle();
  if (error) throw new CreativeError("unavailable", 503);
  if (!data) throw new CreativeError("not_found", 404);
  const variants = await admin.from("zabelie_product_variants").select("id").eq("product_id", id).eq("active", true).limit(1);
  if (variants.error) throw new CreativeError("unavailable", 503);
  if (!data.cover_url) throw new CreativeError("cover_required", 422);
  try { catalogueImageUrl(data.cover_url); } catch { throw new CreativeError("cover_required", 422); }
  return { ...data, price_htg: Number(data.price_htg), has_variants: !!variants.data?.length } as CreativeProduct;
}
function provider() {
  if (!providerConfigured()) throw new CreativeError("creative_disabled", 503);
  return new HiggsfieldCreativeProvider(process.env.HF_API_KEY_ID!, process.env.HF_API_KEY_SECRET!);
}
async function saveAsset(admin: Admin, path: string, url: string) {
  const { bytes, contentType } = await readCreativeImage(url);
  const { error } = await admin.storage.from(CREATIVE_BUCKET).upload(path, bytes, { contentType, upsert: false });
  // A concurrent poll may have already saved the same immutable asset.
  if (error) {
    const existing = await admin.storage.from(CREATIVE_BUCKET).download(path);
    if (existing.error || !existing.data) throw new CreativeError("asset_unavailable", 503);
  }
}
export async function createGeneration(admin: Admin, owner: string, raw: unknown) {
  const parsed = generationSchema.safeParse(raw);
  if (!parsed.success) throw new CreativeError("invalid_request", 422);
  const body = parsed.data;
  const existing = await admin.from("zabelie_creative_jobs").select("*").eq("id", body.requestId).eq("owner_id", owner).maybeSingle();
  if (existing.error) throw new CreativeError("unavailable", 503);
  if (existing.data) {
    const old = existing.data as JobRow;
    if (old.product_id !== body.productId || JSON.stringify(old.settings) !== JSON.stringify(body.settings)) {
      // JSONB key ordering differs from JS, compare values deterministically.
      if (old.product_id !== body.productId || Object.keys(body.settings).some(k => JSON.stringify(old.settings[k as keyof typeof old.settings]) !== JSON.stringify(body.settings[k as keyof typeof body.settings])))
        throw new CreativeError("request_conflict");
    }
    if (old.copies.length !== body.copies.length || JSON.stringify(old.copies) !== JSON.stringify(body.copies) && old.copies.some((c, i) => Object.keys(c).some(k => c[k as keyof typeof c] !== body.copies[i]?.[k as keyof typeof c]))) throw new CreativeError("request_conflict");
    return publicJob(old);
  }
  const engine = provider(), product = await ownProduct(admin, owner, body.productId);
  let price: string | null;
  try { price = cataloguePrice(body.settings, product); } catch (e) { throw new CreativeError((e as Error).message, 422); }
  const prompt = buildCreativePrompt(body.settings);
  const { data: claimed, error } = await admin.rpc("zabelie_creative_reserve", {
    p_owner: owner, p_id: body.requestId, p_product: product.id,
    p_payload: { settings: body.settings, copies: body.copies, product, price_label: price,
      positive_prompt: prompt.positive, negative_prompt: prompt.negative, provider: engine.id, rule_version: prompt.ruleVersion },
  });
  if (error) throw new CreativeError(error.message.includes("creative_quota") ? "creative_quota" : error.message.includes("creative_pending") ? "creative_pending" : "creative_disabled", 503);
  if (!claimed) return publicJob(await ownJob(admin, owner, body.requestId));
  // Snapshot the catalogue asset BEFORE incurring any provider cost.
  try { await saveAsset(admin, owner + "/" + body.requestId + "/product", catalogueImageUrl(product.cover_url)); }
  catch {
    await admin.from("zabelie_creative_jobs").update({ status: "failed", error_code: "asset_unavailable" }).eq("id", body.requestId).eq("owner_id", owner);
    throw new CreativeError("asset_unavailable", 503);
  }
  try {
    const ticket = await engine.submit(prompt);
    const stored = await admin.from("zabelie_creative_jobs").update({ status: "queued", provider_request_id: ticket.requestId, provider_status_url: ticket.statusUrl }).eq("id", body.requestId).eq("owner_id", owner);
    if (stored.error) throw new Error("ticket_write_failed");
  } catch {
    // No automatic retry. Operator reconciliation is needed, including a lost DB acknowledgement.
    await admin.from("zabelie_creative_jobs").update({ status: "unknown", error_code: "submission_unknown" }).eq("id", body.requestId).eq("owner_id", owner);
  }
  return publicJob(await ownJob(admin, owner, body.requestId));
}
export async function refreshGeneration(admin: Admin, owner: string, id: string) {
  let row = await ownJob(admin, owner, id);
  if (["queued", "in_progress", "unknown"].includes(row.status) && row.provider_request_id && row.provider_status_url) {
    const result = await provider().status({ requestId: row.provider_request_id, statusUrl: row.provider_status_url });
    const update = await admin.from("zabelie_creative_jobs").update({ status: result.status, output_url: result.imageUrl ?? null, error_code: null })
      .eq("id", id).eq("owner_id", owner).in("status", ["queued", "in_progress", "unknown"]);
    if (update.error) throw new CreativeError("unavailable", 503);
    row = await ownJob(admin, owner, id);
  }
  if (row.status === "completed" && !row.asset_ready && row.output_url) {
    await saveAsset(admin, owner + "/" + id + "/background", providerImageUrl(row.output_url));
    const updated = await admin.from("zabelie_creative_jobs").update({ asset_ready: true }).eq("id", id).eq("owner_id", owner).eq("status", "completed");
    if (updated.error) throw new CreativeError("unavailable", 503);
    row = await ownJob(admin, owner, id);
  }
  return publicJob(row);
}
async function assertCurrentCatalogue(admin: Admin, owner: string, row: JobRow) {
  const current = await ownProduct(admin, owner, row.product_id);
  if (current.cover_url !== row.product.cover_url || current.title !== row.product.title || (row.price_label !== null &&
    (current.price_htg !== row.product.price_htg || current.has_variants))) throw new CreativeError("catalogue_changed");
  if (row.rule_version !== CREATIVE_RULE_VERSION) throw new CreativeError("rule_changed");
}
export async function reviewGeneration(admin: Admin, owner: string, id: string, raw: unknown) {
  const parsed = reviewSchema.safeParse(raw);
  if (!parsed.success) throw new CreativeError("review_required", 422);
  const row = await ownJob(admin, owner, id);
  if (parsed.data.decision === "accepted") await assertCurrentCatalogue(admin, owner, row);
  const { data, error } = await admin.rpc("zabelie_creative_review", {
    p_owner: owner, p_id: id, p_decision: parsed.data.decision, p_checks: parsed.data.checks, p_note: parsed.data.note,
  });
  if (error) throw new CreativeError("unavailable", 503);
  if (!data) throw new CreativeError("review_required");
  return publicJob(await ownJob(admin, owner, id));
}
export async function exportGeneration(admin: Admin, owner: string, id: string) {
  const row = await ownJob(admin, owner, id);
  if (row.decision !== "accepted" || row.status !== "completed" || !row.asset_ready) throw new CreativeError("review_required");
  await assertCurrentCatalogue(admin, owner, row);
  return publicJob(row);
}
