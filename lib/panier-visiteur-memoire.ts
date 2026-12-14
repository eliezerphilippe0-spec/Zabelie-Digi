import { stockageSession } from "./rechargement-chunk";
import { CLE_PANIER_VISITEUR, lirePanierVisiteur, referencesVisiteur, type Stockage } from "./panier-visiteur";

export const CLE_PANIER_APPAREIL = "zabelie:panier-appareil:v1";
const DUREE = 7 * 24 * 60 * 60 * 1000;

function stockageAppareil() {
  try { return window.localStorage; } catch { return null; }
}

function lireMemoire(appareil: Stockage, maintenant: number) {
  const brut = appareil.getItem(CLE_PANIER_APPAREIL);
  if (!brut || brut.length > 4096) return null;
  try {
    const { expiration, ids } = JSON.parse(brut);
    if (!Number.isSafeInteger(expiration) || expiration <= maintenant || expiration > maintenant + DUREE) return null;
    const selection = referencesVisiteur(ids);
    return selection.length ? { expiration: expiration as number, ids: selection } : null;
  } catch {
    return null;
  }
}

/** Appel en dehors du rendu, au montage, au retour sur la page et à échéance. */
export function purgerPanierExpire(appareil: Stockage | null = stockageAppareil(), maintenant = Date.now()) {
  try {
    if (appareil?.getItem(CLE_PANIER_APPAREIL) != null && !lireMemoire(appareil, maintenant)) {
      appareil.removeItem(CLE_PANIER_APPAREIL);
    }
  } catch { /* Le navigateur peut bloquer le stockage persistant. */ }
}

function notifier() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(CLE_PANIER_VISITEUR));
}

/** Le transfert est volontaire. Un panier privé ouvert ailleurs ne rejoint jamais celui-ci. */
export function memoriserPanier(
  onglet: Stockage | null = stockageSession(), appareil: Stockage | null = stockageAppareil(), maintenant = Date.now(),
): boolean {
  const ids = lirePanierVisiteur(onglet);
  if (!onglet || !appareil || !ids.length) return false;
  try {
    if (lireMemoire(appareil, maintenant)) return false;
    const valeur = JSON.stringify({ expiration: maintenant + DUREE, ids });
    appareil.setItem(CLE_PANIER_APPAREIL, valeur);
    try {
      onglet.removeItem(CLE_PANIER_VISITEUR);
    } catch {
      if (appareil.getItem(CLE_PANIER_APPAREIL) === valeur) appareil.removeItem(CLE_PANIER_APPAREIL);
      return false;
    }
    notifier();
    return true;
  } catch {
    return false;
  }
}

/** Présente la même interface de stockage à l'ajout, au retrait et à la fusion.
 * La date d'origine reste fixe. Une réponse tardive ne recrée pas un panier effacé. */
export function panierActif(
  onglet: Stockage | null = stockageSession(), appareil: Stockage | null = stockageAppareil(), horloge = Date.now,
): { stockage: Stockage | null; expiration: number | null } {
  const prive = { stockage: onglet, expiration: null };
  if (!appareil) return prive;
  try {
    if (onglet?.getItem(CLE_PANIER_VISITEUR)) return prive;
    const memo = lireMemoire(appareil, horloge());
    if (!memo) return prive;
    const { expiration } = memo;
    function actuelle() {
      const active = lireMemoire(appareil!, horloge());
      if (active?.expiration !== expiration) throw new Error("Panier expiré");
      return active;
    }
    return {
      expiration,
      stockage: {
        getItem() { return JSON.stringify(actuelle().ids); },
        setItem(_, valeur) {
          actuelle();
          const ids = referencesVisiteur(JSON.parse(valeur));
          if (!ids.length) throw new Error("Sélection invalide");
          appareil.setItem(CLE_PANIER_APPAREIL, JSON.stringify({ expiration, ids }));
        },
        removeItem() {
          actuelle();
          appareil.removeItem(CLE_PANIER_APPAREIL);
        },
      },
    };
  } catch {
    return prive;
  }
}

export function effacerPanierVisiteur(expiration: number | null) {
  const panier = panierActif();
  if (!panier.stockage || expiration !== panier.expiration) return false;
  try {
    panier.stockage.removeItem(CLE_PANIER_VISITEUR);
    notifier();
    return true;
  } catch {
    return false;
  }
}
