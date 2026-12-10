import { notFound } from "next/navigation";
import { getCreator } from "@/lib/creators";
import { getLang } from "@/lib/i18n-server";
import { BoutiqueVue } from "@/components/boutique-vue";
import { hrefBoutique } from "@/lib/boutique-href";
import { metaLangue } from "@/lib/langue-url";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [creator, lang] = await Promise.all([getCreator(id), getLang()]);
  return {
    title: creator ? `${creator.displayName} — Zabelie` : "Créateur — Zabelie",
    // L'adresse lisible est la CANONIQUE dès qu'elle existe : sans ça, les
    // deux URL se feraient concurrence dans l'index des moteurs. Préfixée par
    // la langue servie (`/fr/boutik/<slug>`), comme la balise de `/boutik/<slug>`
    // elle-même : `/boutik/<slug>` nu n'est pas une canonique.
    ...(creator?.boutikSlug ? metaLangue(`/boutik/${creator.boutikSlug}`, lang) : {}),
  };
}

export default async function CreatorPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [creator, lang] = await Promise.all([getCreator(id), getLang()]);
  if (!creator) notFound();
  return (
    <BoutiqueVue
      creator={creator}
      lang={lang}
      partageHref={hrefBoutique(creator)}
    />
  );
}
