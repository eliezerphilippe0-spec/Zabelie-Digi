import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { CreativeStudio } from "@/components/creative-studio";
import { creativeCopy as c } from "@/lib/creative-copy";
export const dynamic = "force-dynamic";
export const metadata = { title: "Estidyo kreyatif — Zabelie", robots: { index: false, follow: false } };
export default async function CreativeStudioPage() {
  if (!await getCurrentUser()) redirect("/connexion?next=/studio-creatif");
  return <div className="bg-grain min-h-dvh"><SiteNav/><main id="main" lang="ht" className="mx-auto max-w-7xl px-5 py-10">
    <Link href="/vendre" className="text-sm underline underline-offset-4">{c.back}</Link>
    <header className="my-8 max-w-2xl"><p className="text-xs font-semibold uppercase tracking-widest text-mist">{c.eyebrow}</p>
      <h1 className="mt-3 font-display text-4xl font-bold md:text-5xl">{c.title}</h1><p className="mt-4 text-lg text-mist">{c.intro}</p></header>
    <CreativeStudio/>
  </main><SiteFooter/></div>;
}
