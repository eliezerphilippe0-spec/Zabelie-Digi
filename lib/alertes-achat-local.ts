import { AUCUNE_ALERTE, choixValides, type ChoixAlertes, type EspaceAlertes } from "@/lib/alertes-achat";

type Stockage = Pick<Storage, "getItem" | "setItem" | "removeItem">;
export const EVENEMENT_ALERTES = "zabelie:alertes-achat";

/** Protection locale contre la confusion entre comptes et les modifications
 * accidentelles sur un appareil partagé. L'empreinte issue de la session ne
 * va jamais dans le stockage. Elle ne donne aucun droit côté serveur. */
async function cleLocale(espace: EspaceAlertes) {
  const octets = Uint8Array.from(espace.portee.match(/../g) ?? [], h => parseInt(h, 16));
  return crypto.subtle.importKey("raw", octets, "AES-GCM", false, ["encrypt", "decrypt"]);
}

export async function ouvrirAlertes(espace: EspaceAlertes, brut: string | null): Promise<ChoixAlertes | null> {
  if (brut === null) return AUCUNE_ALERTE;
  if (!brut || brut.length > 4096) return null;
  try {
    const bloc = Uint8Array.from(atob(brut), c => c.charCodeAt(0));
    const contenu = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: bloc.subarray(0, 12) }, await cleLocale(espace), bloc.subarray(12),
    );
    const choix: unknown = JSON.parse(new TextDecoder().decode(contenu));
    return choixValides(choix) ? choix : null;
  } catch {
    return null;
  }
}

/** Une autre page a pu retirer son accord pendant la vérification serveur.
 * Ne pas écraser son dernier choix. Le retrait intégral reste possible même
 * si le navigateur ne sait plus ouvrir le contenu enregistré. */
export async function sauverAlertes(
  stockage: Stockage, espace: EspaceAlertes, avant: string | null, choix: ChoixAlertes,
): Promise<boolean> {
  if (!choixValides(choix)) return false;
  try {
    let texte: string | null = null;
    if (choix.prix.length || choix.boutiquesDepuis !== null) {
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const clair = new TextEncoder().encode(JSON.stringify({
        prix: choix.prix.map(({ id, prix }) => ({ id, prix })), boutiquesDepuis: choix.boutiquesDepuis,
      }));
      const bloc = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await cleLocale(espace), clair);
      texte = btoa(String.fromCharCode(...iv, ...new Uint8Array(bloc)));
    }
    if (stockage.getItem(espace.cle) !== avant) return false;
    if (texte) stockage.setItem(espace.cle, texte);
    else stockage.removeItem(espace.cle);
    if (typeof window !== "undefined") window.dispatchEvent(new Event(EVENEMENT_ALERTES));
    return true;
  } catch {
    return false;
  }
}
