import { estOffreEssai } from "./offre-essai";

type Etape = "search_offer_opened" | "search_cart_added" | "search_login_requested";
const cle = "zabelie:progression";

/** Relier les étapes dans cet onglet seulement. Le serveur reçoit un nom
 * d'événement, jamais un profil, une URL, un terme, une commune ou un slug. */
export function mesurerParcours(event: Etape, slug: string) {
  try {
    if (!slug || estOffreEssai(slug) || navigator.doNotTrack === "1" || navigator.webdriver) return;
    const maintenant = Date.now();
    const debut = event === "search_offer_opened";
    const trace = debut ? { slug, date: maintenant, panier: false, connexion: false }
      : JSON.parse(sessionStorage.getItem(cle) || "null");
    if (!trace || trace.slug !== slug || !(trace.date <= maintenant && trace.date > maintenant - 1800000)) return;
    if (!debut) {
      const etape = event === "search_cart_added" ? "panier" : "connexion";
      if (trace[etape]) return;
      trace[etape] = true;
    }
    sessionStorage.setItem(cle, JSON.stringify(trace));
    void fetch("/api/metrics/landing", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ event }),
      referrerPolicy: "no-referrer", keepalive: true, credentials: "omit",
    }).catch(() => undefined);
  } catch { /* Le refus du stockage n'empêche jamais de continuer. */ }
}
