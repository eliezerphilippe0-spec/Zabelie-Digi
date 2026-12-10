import { getCreatorBySlug } from "@/lib/creators";
import { slugValide } from "@/lib/boutik-slug";
import { imageBoutique } from "@/components/og-boutique";

// Aperçu de partage de `/boutik/<slug>` — la même vitrine que `/createur/<id>`
// (`components/og-boutique.tsx`). Une forme de slug invalide ne consulte pas
// la base, comme la page.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const alt = "Boutique créateur — Zabelie";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return imageBoutique(slugValide(slug) ? await getCreatorBySlug(slug).catch(() => null) : null);
}
