import { EtatPartage } from "@/components/partage-remise";
import { suiviProche } from "@/lib/suivi-proche-libelles";
import { t } from "@/lib/i18n";
import { getLang } from "@/lib/i18n-server";

export async function generateMetadata() {
  return { title: suiviProche[await getLang()].title, robots: { index: false, follow: false }, referrer: "no-referrer" as const };
}

export default async function SuiviRemise() {
  const lang = await getLang();
  const c = suiviProche[lang];
  return <main id="main" className="mx-auto max-w-lg px-5 py-12">
    <p className="mb-4 font-bold">Zabelie</p>
    <h1>{c.title}</h1>
    <EtatPartage c={c} etats={{
      awaiting_shipment: t(lang, "ship.state.awaiting"),
      shipped: t(lang, "ship.state.shipped"),
      received: c.received,
    }} />
    <noscript>{c.noScript}</noscript>
  </main>;
}
