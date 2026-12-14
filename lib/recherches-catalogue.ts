import { catalogueHref, parseCatalogueSearch } from "./catalogue-query";

export const DUREE_ALERTE = 30 * 86_400_000;
const DUREE_RETOUR = 30 * 60_000;
const JOUR = 86_400_000;
export type NotificationLocale = { dernier: number | null; annonces: string[] };
export type RechercheSuivie = { href: string; date: number; notification?: NotificationLocale };
const UUID = /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i;

export function filtresDuLien(href: string) {
  return parseCatalogueSearch(Object.fromEntries(new URLSearchParams(href.split("?")[1])));
}

/** Ne jamais naviguer vers une URL arbitraire lue depuis le navigateur. */
export function lienCatalogueValide(href: unknown): string | null {
  if (typeof href !== "string" || href.length > 2400) return null;
  const parties = /^(\/(?:fr|ht|en|es))?\/catalogue(?:\?([^#]*))?$/.exec(href);
  if (!parties) return null;
  const canonique = (parties[1] ?? "") + catalogueHref(Object.fromEntries(new URLSearchParams(parties[2])));
  return canonique === href ? canonique : null;
}

/** L'alerte est locale et visible sur un appareil partagé. Écarter les chaînes
 * de contact, les URL et les données sans rapport avec les filtres publics. */
export function rechercheEnregistrable(href: unknown): href is string {
  if (typeof href !== "string" || !lienCatalogueValide(href)) return false;
  const f = filtresDuLien(href);
  if (f.page > 1 || f.priceRangeInvalid || !(f.q || f.univers || f.zd || f.cat || f.sous)) return false;
  if (f.zk && !f.zd || f.zq && !f.zk) return false;
  if ([f.zd, f.zk, f.zq].some(id => id && !UUID.test(id))) return false;
  return [f.q, f.cat, f.sous].every(s => !s || (
    s.length <= 80 && /^[\p{L}\p{N}\p{M} '\u2019&+-]+$/u.test(s) && s.replace(/\D/g, "").length < 8
  ));
}

function lire(brut: string | null, maintenant: number, duree: number) {
  if (!brut || brut.length > 4096) return null;
  try {
    const valeur = JSON.parse(brut);
    if (!Number.isSafeInteger(valeur?.date) || valeur.date > maintenant || maintenant - valeur.date >= duree) return null;
    if (!lienCatalogueValide(valeur.href)) return null;
    return valeur as { href: string; date: number; slug?: unknown; y?: unknown; notification?: NotificationLocale };
  } catch {
    return null;
  }
}

export function lireRetour(brut: string | null, slug: string, maintenant = Date.now()) {
  const retour = lire(brut, maintenant, DUREE_RETOUR);
  if (!retour || !slug || retour.slug !== slug || typeof retour.y !== "number" || !Number.isFinite(retour.y) || retour.y < 0) return null;
  return { href: retour.href, y: retour.y, slug, date: retour.date };
}

export function lireRecherche(brut: string | null, maintenant = Date.now()): RechercheSuivie | null {
  const choix = lire(brut, maintenant, DUREE_ALERTE);
  if (!choix || !rechercheEnregistrable(choix.href)) return null;
  const { href, date, notification } = choix;
  if (notification && Array.isArray(notification.annonces) && notification.annonces.length <= 32
    && notification.annonces.every(id => typeof id === "string" && /^[a-z0-9-]{1,64}$/i.test(id))
    && (notification.dernier === null || (Number.isSafeInteger(notification.dernier)
      && notification.dernier >= date && notification.dernier <= maintenant))) {
    return { href, date, notification: { dernier: notification.dernier, annonces: notification.annonces } };
  }
  return { href, date };
}

/** Uniquement la plus récente des offres correspondantes. Conserver son
 * identifiant public évite une seconde notification si elle remonte en tête. */
export function annonceLocale(choix: RechercheSuivie, id: string, maintenant = Date.now()): RechercheSuivie | null {
  const n = choix.notification;
  if (!n || n.annonces.includes(id) || !/^[a-z0-9-]{1,64}$/i.test(id)) return null;
  if (maintenant < choix.date || maintenant - choix.date >= DUREE_ALERTE) return null;
  if (n.dernier !== null && maintenant - n.dernier < JOUR) return null;
  return { ...choix, notification: { dernier: maintenant, annonces: [...n.annonces, id] } };
}
