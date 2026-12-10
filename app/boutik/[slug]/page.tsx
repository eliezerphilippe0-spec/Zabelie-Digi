import { notFound } from "next/navigation";
import { getCreatorBySlug } from "@/lib/creators";
import { getLang } from "@/lib/i18n-server";
import { metaLangue } from "@/lib/langue-url";
import { descriptionCourte, partage } from "@/lib/meta-page";
import { t } from "@/lib/i18n";
import { headers } from "next/headers";
import { jsonLdFilAriane, jsonLdTexte } from "@/lib/jsonld-fil-ariane";
import { BoutiqueVue } from "@/components/boutique-vue";
import { slugValide } from "@/lib/boutik-slug";

export const dynamic = "force-dynamic";

/**
 * L'ADRESSE QU'ON PARTAGE — `zabelie.com/boutik/mari-jakmel`.
 *
 * `/createur/<id>` continue de répondre : les liens déjà en circulation ne
 * cassent pas, et un profil sans slug (nom illisible, `0083` pas encore
 * appliquée) n'a que celui-là. C'est la raison d'être de `hrefBoutique` —
 * une seule fonction décide laquelle des deux on propose.
 *
 * Tant que `0083` n'est pas appliquée, cette route rend 404 : la colonne
 * n'existe pas, donc l'adresse n'existe pas. C'est la vérité, et c'est
 * préférable à une correspondance devinée.
 */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [creator, lang] = await Promise.all([slugValide(slug) ? getCreatorBySlug(slug) : null, getLang()]);
  if (!creator) return { title: "Boutik — Zabelie" };
  /* Lot SEO du 2026-12-09 : chaque boutique reprenait SITE_DESCRIPTION, la
   * même phrase pour toutes, et partageait sans aperçu propre. La description
   * vient de la bio du vendeur ; sans bio, une phrase localisée qui le nomme.
   * L'image vient de `opengraph-image.tsx` du dossier (Next l'ajoute seul). */
  const title = `${creator.displayName} — Zabelie`;
  const description = descriptionCourte(creator.bio) || t(lang, "meta.boutik.description", { name: creator.displayName });
  const langue = metaLangue(`/boutik/${slug}`, lang);
  const { openGraph, twitter } = partage(lang, title, description, langue.alternates.canonical);
  return {
    title,
    description,
    ...langue,
    // Sans `images` : celle du dossier (`opengraph-image.tsx`, la vitrine du vendeur)
    // prime ; redonner l'image générique du site la masquerait.
    openGraph: { ...openGraph, images: undefined },
    twitter: { ...twitter, images: undefined },
  };
}

export default async function BoutikPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  /* On ne consulte la base que pour une forme qu'on sait valide : une URL
     retapée n'a pas à devenir une requête. */
  if (!slugValide(slug)) notFound();

  const [creator, lang] = await Promise.all([getCreatorBySlug(slug), getLang()]);
  if (!creator) notFound();

  /* Fil d'Ariane balisé : Accueil > boutique. */
  const filAriane = jsonLdFilAriane([
    { nom: t(lang, "nav.home"), chemin: "/" },
    { nom: creator.displayName, chemin: `/boutik/${slug}` },
  ], lang);
  return (
    <>
      <script nonce={(await headers()).get("x-zabelie-nonce") ?? undefined} type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdTexte(filAriane) }} />
      <BoutiqueVue creator={creator} lang={lang} partageHref={`/boutik/${slug}`} />
    </>
  );
}
