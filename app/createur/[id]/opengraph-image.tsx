import { getCreator } from "@/lib/creators";
import { imageBoutique } from "@/components/og-boutique";

// Aperçu de partage d'une boutique créateur (la page a un CTA « Partage ta
// boutique sur WhatsApp » — ce lien doit s'afficher comme une vitrine).
// Le rendu vit dans `components/og-boutique.tsx`, partagé avec `/boutik/<slug>`.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const alt = "Boutique créateur — Zabelie";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return imageBoutique(await getCreator(id).catch(() => null));
}
