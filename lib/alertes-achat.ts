import { UUID_RE } from "@/lib/collections";
import type { espaceAlertes } from "@/lib/alertes-achat-compte";

export const MAX_ALERTES_PRIX = 24;
export type EspaceAlertes = ReturnType<typeof espaceAlertes>;
export type ReperePrix = { id: string; prix: number };
export type ChoixAlertes = { prix: ReperePrix[]; boutiquesDepuis: number | null };
export type OffreAlerte = ReperePrix & { titre: string; slug: string; boutique: string };
export type BilanAlertes = { offres: OffreAlerte[]; nouveautes: OffreAlerte[]; a: number };
export const AUCUNE_ALERTE: ChoixAlertes = { prix: [], boutiquesDepuis: null };

export function prixValide(prix: unknown): prix is number {
  return typeof prix === "number" && Number.isSafeInteger(prix) && prix > 0;
}

export function selectionValide(ids: unknown): ids is string[] {
  return Array.isArray(ids) && ids.length <= MAX_ALERTES_PRIX && new Set(ids).size === ids.length &&
    ids.every(id => typeof id === "string" && UUID_RE.test(id));
}

export function choixValides(choix: unknown): choix is ChoixAlertes {
  if (!choix || typeof choix !== "object") return false;
  const { prix, boutiquesDepuis } = choix as ChoixAlertes;
  return Array.isArray(prix) && prix.length <= MAX_ALERTES_PRIX &&
    prix.every(p => p && prixValide(p.prix)) && selectionValide(prix.map(p => p.id)) &&
    (boutiquesDepuis === null || (Number.isSafeInteger(boutiquesDepuis) && boutiquesDepuis > 0));
}

export function enBaisse(rep: ReperePrix, offre?: ReperePrix) {
  return offre?.id === rep.id && prixValide(rep.prix) && prixValide(offre.prix) && offre.prix < rep.prix;
}

/** Le prix de référence ne remonte pas à la consultation d'une offre plus
 * chère. Seule une baisse que l'acheteur a marquée comme lue avance le repère. */
export function marquerCommeLu(choix: ChoixAlertes, bilan: BilanAlertes): ChoixAlertes {
  return {
    prix: choix.prix.map(rep => {
      const offre = bilan.offres.find(o => enBaisse(rep, o));
      return offre ? { id: rep.id, prix: offre.prix } : rep;
    }),
    boutiquesDepuis: choix.boutiquesDepuis && bilan.nouveautes.length ? bilan.a : choix.boutiquesDepuis,
  };
}

export function ficheNouvelle(creeeLe: string, suivieLe: string | undefined, depuis: number, maintenant: number) {
  if (!suivieLe) return false;
  const date = Date.parse(creeeLe);
  return date > Math.max(depuis, Date.parse(suivieLe)) && date <= maintenant;
}
