import Link from "next/link";
import { headers } from "next/headers";
import { jsonLdFilAriane, jsonLdTexte } from "@/lib/jsonld-fil-ariane";
import { notFound } from "next/navigation";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { BUYING_GUIDES, guideHref, guideMeta } from "@/lib/buying-guides";
import { t, isLang } from "@/lib/i18n";
import { partage } from "@/lib/meta-page";
export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const title = t(lang, "guides.title"); const description = t(lang, "guides.intro");
  const meta = guideMeta(lang);
  return { title, description, ...meta, ...partage(lang, title, description, meta.alternates.canonical) };
}
export default async function GuidesPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  /* Fil d'Ariane balisé : Accueil > Guides. */
  const filAriane = jsonLdFilAriane([
    { nom: t(lang, "nav.home"), chemin: "/" },
    { nom: t(lang, "guides.title"), chemin: guideMeta(lang).alternates.canonical },
  ], lang);
  return <div className="min-h-dvh bg-grain"><SiteNav /><main id="main" className="mx-auto max-w-6xl px-5 py-10">
    <script nonce={(await headers()).get("x-zabelie-nonce") ?? undefined} type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdTexte(filAriane) }} />
    <nav aria-label={t(lang, "nav.breadcrumb")} className="text-sm text-mist"><Link href="/" className="-mx-1.5 inline-flex min-h-11 items-center -my-3 px-1.5 underline">{t(lang, "nav.home")}</Link></nav>
    <h1 className="mt-5 max-w-3xl">{t(lang, "guides.title")}</h1>
    <p className="mt-4 max-w-3xl text-base leading-7 text-mist">{t(lang, "guides.intro")}</p>
    <div className="mt-8 grid gap-5 md:grid-cols-3">{BUYING_GUIDES.map((guide) => <Link key={guide.slug} href={guideHref(lang, guide.slug)} className="rounded-xl border border-line bg-surface p-6 hover:border-accent">
      <h2>{t(lang, guide.title)}</h2><p className="mt-4 text-base leading-7 text-mist">{t(lang, guide.intro)}</p>
    </Link>)}</div>
  </main><SiteFooter /></div>;
}
