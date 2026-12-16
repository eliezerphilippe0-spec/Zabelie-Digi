import { catalogueHref } from "./catalogue-query";
import type { Departement } from "./home-destinations";

export const CLE_DESTINATION = "zabelie.destination.v1";
export type ChoixVisite = { proche: boolean; ici: string; ailleurs: string };
export const initial: ChoixVisite = { proche: false, ici: "", ailleurs: "" };

/** Construire les deux liens uniquement pour le lieu choisi. Le département
 * d'une commune vient toujours de l'arbre actif fourni par le serveur. */
export function liensDestination(zones: Departement[], id: string) {
  if (!id) return;
  const dep = zones.find(d => d.id === id || d.communes.some(c => c.id === id));
  if (!dep) return;
  const filtre = { zd: dep.id, zk: dep.id === id ? undefined : id };
  return {
    id,
    href: catalogueHref(filtre),
    proche: catalogueHref({ ...filtre, univers: "objets" }),
  };
}

/** Les onglets existants ont mémorisé le lien complet. Une ancienne commune
 * ou un parent devenu incohérent ne doit jamais réactiver un filtre. */
export function destinationActive(zones: Departement[], choix: string) {
  if (!choix.startsWith("/catalogue?")) return;
  const params = new URLSearchParams(choix.slice("/catalogue?".length));
  const lieu = liensDestination(zones, params.get("zk") ?? params.get("zd") ?? "");
  return lieu?.href === choix ? lieu : undefined;
}

export function lireDestination(valeur: string | null): ChoixVisite {
  if (!valeur || valeur.length > 1024) return initial;
  try {
    const v = JSON.parse(valeur);
    if (typeof v?.proche === "boolean" && typeof v.ici === "string" && typeof v.ailleurs === "string") {
      return { proche: v.proche, ici: v.ici, ailleurs: v.ailleurs };
    }
  } catch { /* Le navigateur a rendu une valeur illisible. */ }
  return initial;
}

export function pourUnProche(v: ChoixVisite, zd?: string | null, zk?: string | null) {
  if (!v.proche || !v.ailleurs.startsWith("/catalogue?")) return false;
  const p = new URLSearchParams(v.ailleurs.slice("/catalogue?".length));
  return !!zd && p.get("zd") === zd && p.get("zk") === (zk || null);
}

export function lectureOnglet(): ChoixVisite {
  try { return lireDestination(sessionStorage.getItem(CLE_DESTINATION)); }
  catch { return initial; }
}
