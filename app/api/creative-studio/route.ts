import { creativeApi, creativeBody, creativeJson } from "@/lib/creative-api";
import { createGeneration, providerConfigured, publicJob } from "@/lib/creative-studio-server";
export const runtime = "nodejs";
export const maxDuration = 60;
export const GET = (req: Request) => creativeApi(req, async (admin, owner) => {
  const [products, jobs, config] = await Promise.all([
    admin.from("products").select("id,title,cover_url,price_htg").eq("seller_id", owner).neq("status", "archived").order("created_at", { ascending: false }).limit(100),
    admin.from("zabelie_creative_jobs").select("*").eq("owner_id", owner).order("created_at", { ascending: false }).limit(30),
    admin.from("zabelie_creative_config").select("enabled,daily_limit").eq("singleton", true).maybeSingle(),
  ]);
  if (products.error || jobs.error || config.error) return creativeJson({ code: "unavailable" }, 503);
  return creativeJson({ products: products.data, jobs: (jobs.data ?? []).map(publicJob),
    enabled: !!(config.data?.enabled && config.data.daily_limit > 0 && providerConfigured()), dailyLimit: config.data?.daily_limit ?? 0 });
});
export const POST = (req: Request) => creativeApi(req, async (admin, owner) => creativeJson(await createGeneration(admin, owner, await creativeBody(req))));
