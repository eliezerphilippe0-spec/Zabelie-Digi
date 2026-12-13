import Link from "next/link";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { CentreAlertes } from "@/components/centre-alertes";
import { espaceAlertes } from "@/lib/alertes-achat-compte";
import { libellesAlertes } from "@/lib/alertes-achat-libelles";
import { getLang } from "@/lib/i18n-server";
import { t } from "@/lib/i18n";
import { isSupabaseConfigured } from "@/lib/products";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  return { title: libellesAlertes(await getLang()).titre, robots: { index: false, follow: false } };
}

export default async function Page() {
  const lang = await getLang();
  const texte = libellesAlertes(lang);
  const user = isSupabaseConfigured() ? (await (await createClient()).auth.getUser()).data.user : null;
  const espace = user && espaceAlertes(user.id);
  return (
    <div className="bg-grain min-h-dvh">
      <SiteNav />
      <main id="main" className="mx-auto max-w-3xl px-5 py-12">
        <h1>{texte.titre}</h1>
        <p className="mt-3 text-mist">{texte.principe}</p>
        <nav className="my-5 flex flex-wrap gap-x-4" aria-label={t(lang, "collections.title")}>
          <Link className="inline-flex min-h-11 items-center underline" href="/favoris">{texte.favoris}</Link>
          <Link className="inline-flex min-h-11 items-center underline" href="/boutiques-suivies">{texte.suivies}</Link>
        </nav>
        {espace ? <CentreAlertes key={espace.cle} espace={espace} texte={texte} />
          : <Link href="/connexion?next=%2Falertes-achat" className="bouton bouton-primaire">{t(lang, "nav.login")}</Link>}
      </main>
      <SiteFooter />
    </div>
  );
}
