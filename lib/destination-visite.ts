export const CLE_DESTINATION = "zabelie.destination.v1";
export type ChoixVisite = { proche: boolean; ici: string; ailleurs: string };
export const initial: ChoixVisite = { proche: false, ici: "", ailleurs: "" };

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
