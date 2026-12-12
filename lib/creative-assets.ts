import { configPublique } from "./supabase/config";
import { dimensionsDepuisEntete } from "./image-limits";
import { MEDIA_BUCKET } from "./storage-buckets";

export function catalogueImageUrl(value: string): string {
  const url = new URL(value), root = new URL(configPublique().url);
  if (url.origin !== root.origin || url.protocol !== "https:" || url.username || url.password ||
      !url.pathname.startsWith("/storage/v1/object/public/" + MEDIA_BUCKET + "/") || url.search || url.hash) throw new Error("invalid_catalogue_image");
  return url.href;
}
/** Administrator-controlled, exact CDN hosts. Never accept a host supplied in the API request. */
export function providerImageUrl(value: string): string {
  const url = new URL(value);
  const hosts = (process.env.CREATIVE_IMAGE_HOSTS ?? "").split(",").map(h => h.trim().toLowerCase()).filter(Boolean);
  if (url.protocol !== "https:" || url.port || url.username || url.password || url.hash ||
      !hosts.includes(url.hostname) || !/^[a-z0-9-]+(?:\.[a-z0-9-]+)+$/.test(url.hostname) ||
      /(?:^|\.)(?:localhost|local|internal|test|invalid)$/.test(url.hostname) || /^\d+(\.\d+){3}$/.test(url.hostname))
    throw new Error("unapproved_image_host");
  return url.href;
}
export async function readCreativeImage(url: string): Promise<{ bytes: Uint8Array; contentType: string }> {
  const res = await fetch(url, { redirect: "error", cache: "no-store", signal: AbortSignal.timeout(20000) });
  const type = res.headers.get("content-type")?.split(";")[0];
  const limit = 12 * 1024 * 1024;
  if (!res.ok || !type || !["image/png", "image/jpeg", "image/webp"].includes(type) || Number(res.headers.get("content-length")) > limit || !res.body) throw new Error("invalid_image");
  const reader = res.body.getReader(), parts: Uint8Array[] = [];
  let size = 0;
  try {
    for (;;) { const { done, value } = await reader.read(); if (done) break; size += value.length;
      if (size > limit) throw new Error("image_too_large"); parts.push(value); }
  } finally { await reader.cancel(); }
  const bytes = new Uint8Array(size); let offset = 0;
  for (const part of parts) { bytes.set(part, offset); offset += part.length; }
  const dimensions = dimensionsDepuisEntete(bytes);
  if (!dimensions || dimensions.largeur < 1 || dimensions.hauteur < 1 || dimensions.largeur > 5000 || dimensions.hauteur > 5000) throw new Error("invalid_image_dimensions");
  const actualType = bytes[0] === 0x89 ? "image/png" : bytes[0] === 0xff ? "image/jpeg" : "image/webp";
  if (actualType !== type) throw new Error("invalid_image_type");
  return { bytes, contentType: type };
}
