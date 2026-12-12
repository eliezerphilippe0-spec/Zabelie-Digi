import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireActiveAccount } from "@/lib/auth";
import { rateLimit } from "@/lib/zabelie-rate-limit";
import { CreativeError } from "@/lib/creative-studio-server";

export function creativeJson(value: unknown, status = 200) {
  return NextResponse.json(value, { status, headers: { "Cache-Control": "private, no-store" } });
}
export async function creativeBody(req: Request): Promise<unknown> {
  if (!req.headers.get("content-type")?.includes("application/json")) throw new CreativeError("json_required", 415);
  const text = await req.text();
  if (text.length > 16000) throw new CreativeError("too_large", 413);
  try { return JSON.parse(text); } catch { throw new CreativeError("invalid_request", 422); }
}
export async function creativeApi(req: Request, work: (admin: ReturnType<typeof createAdminClient>, owner: string) => Promise<Response>) {
  try {
    if (req.method !== "GET" && req.headers.get("origin") && req.headers.get("origin") !== new URL(req.url).origin) throw new CreativeError("origin_refused", 403);
    const client = await createClient(), { data: { user } } = await client.auth.getUser();
    if (!user) return creativeJson({ code: "authentication_required" }, 401);
    const refusal = await requireActiveAccount(user.id);
    if (refusal) return refusal;
    const admin = createAdminClient();
    if (req.method !== "GET" && !await rateLimit(admin, "creative:" + user.id, 60, 60)) return creativeJson({ code: "rate_limited" }, 429);
    return await work(admin, user.id);
  } catch (error) {
    return creativeJson({ code: error instanceof CreativeError ? error.code : "unavailable" }, error instanceof CreativeError ? error.status : 503);
  }
}
