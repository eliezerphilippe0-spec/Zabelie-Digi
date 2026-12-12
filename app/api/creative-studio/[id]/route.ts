import { creativeApi, creativeBody, creativeJson } from "@/lib/creative-api";
import { CreativeError, exportGeneration, ownJob, publicJob, refreshGeneration, reviewGeneration } from "@/lib/creative-studio-server";
export const runtime = "nodejs";
export const maxDuration = 60;
type Context = { params: Promise<{ id: string }> };
async function jobId(context: Context) {
  const { id } = await context.params;
  if (!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(id)) throw new CreativeError("not_found", 404);
  return id;
}
export const GET = (req: Request, context: Context) => creativeApi(req, async (admin, owner) =>
  creativeJson(new URL(req.url).searchParams.get("export") === "1" ? await exportGeneration(admin, owner, await jobId(context)) : publicJob(await ownJob(admin, owner, await jobId(context)))));
export const POST = (req: Request, context: Context) => creativeApi(req, async (admin, owner) => {
  await creativeBody(req);
  return creativeJson(await refreshGeneration(admin, owner, await jobId(context)));
});
export const PATCH = (req: Request, context: Context) => creativeApi(req, async (admin, owner) => creativeJson(await reviewGeneration(admin, owner, await jobId(context), await creativeBody(req))));
