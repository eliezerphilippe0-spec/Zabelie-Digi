import { creativeApi } from "@/lib/creative-api";
import { CreativeError, ownJob } from "@/lib/creative-studio-server";
import { CREATIVE_BUCKET } from "@/lib/storage-buckets";
export const runtime = "nodejs";
export const GET = (req: Request, context: { params: Promise<{ id: string }> }) => creativeApi(req, async (admin, owner) => {
  const { id } = await context.params;
  if (!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(id)) throw new CreativeError("not_found", 404);
  const row = await ownJob(admin, owner, id);
  const kind = new URL(req.url).searchParams.get("kind");
  if (kind !== "product" && kind !== "background") throw new CreativeError("not_found", 404);
  if (kind === "background" && !row.asset_ready) throw new CreativeError("asset_unavailable", 404);
  const { data, error } = await admin.storage.from(CREATIVE_BUCKET).download(owner + "/" + id + "/" + kind);
  if (error || !data) throw new CreativeError("asset_unavailable", 503);
  return new Response(data, { headers: { "Content-Type": data.type, "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" } });
});
