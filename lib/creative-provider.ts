import type { CreativePrompt } from "./creative-studio";
export type ProviderTicket = { requestId: string; statusUrl: string };
export type ProviderResult = { status: "queued" | "in_progress" | "completed" | "failed" | "nsfw" | "canceled"; imageUrl?: string };
export interface CreativeProvider {
  readonly id: string;
  submit(prompt: CreativePrompt): Promise<ProviderTicket>;
  status(ticket: ProviderTicket): Promise<ProviderResult>;
}
const ROOT = "https://api.higgsfield.ai";
export function validStatusUrl(value: string, requestId: string): boolean {
  try { const u = new URL(value); return /^[a-zA-Z0-9_-]{1,128}$/.test(requestId) && u.origin === ROOT &&
    u.pathname === "/requests/" + requestId + "/status" && !u.search && !u.hash && !u.username && !u.password; } catch { return false; }
}
export function higgsfieldPayload(prompt: CreativePrompt) {
  return { prompt: prompt.positive + "\nEXCLUSIONS (mandatory): " + prompt.negative,
    aspect_ratio: prompt.format === "4:5" ? "3:4" : prompt.format, resolution: "2k", enhance_prompt: false };
}
export class HiggsfieldCreativeProvider implements CreativeProvider {
  readonly id = "higgsfield/marketing-studio/image";
  constructor(private keyId: string, private secret: string, private request: typeof fetch = fetch) {}
  private async call(url: string, init: RequestInit = {}) {
    const res = await this.request(url, { ...init, redirect: "error", cache: "no-store",
      headers: { "Content-Type": "application/json", Authorization: "Key " + this.keyId + ":" + this.secret },
      signal: AbortSignal.timeout(25000) });
    if (!res.ok) throw new Error("provider_unavailable");
    // Do not include provider bodies in errors: they may contain credentials or signed URLs.
    return await res.json();
  }
  async submit(prompt: CreativePrompt): Promise<ProviderTicket> {
    // Exactly one POST. A timeout is ambiguous and MUST NOT trigger a paid resubmission.
    const data = await this.call(ROOT + "/marketing-studio/image", { method: "POST", body: JSON.stringify(higgsfieldPayload(prompt)) });
    if (typeof data.request_id !== "string" || typeof data.status_url !== "string" || !validStatusUrl(data.status_url, data.request_id)) throw new Error("provider_invalid_ticket");
    return { requestId: data.request_id, statusUrl: data.status_url };
  }
  async status(ticket: ProviderTicket): Promise<ProviderResult> {
    if (!validStatusUrl(ticket.statusUrl, ticket.requestId)) throw new Error("provider_invalid_ticket");
    const data = await this.call(ticket.statusUrl);
    if (data.request_id !== ticket.requestId || !["queued", "in_progress", "completed", "failed", "nsfw", "canceled"].includes(data.status)) throw new Error("provider_invalid_result");
    if (data.status === "completed" && (typeof data.images?.[0]?.url !== "string" || !data.images[0].url.startsWith("https://"))) throw new Error("provider_invalid_image");
    return { status: data.status, ...(data.status === "completed" ? { imageUrl: data.images[0].url } : {}) };
  }
}
