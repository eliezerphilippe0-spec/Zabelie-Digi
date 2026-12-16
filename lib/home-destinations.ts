import { libelleZone, type Zone } from "./zones";
import type { Lang } from "./i18n";

type Destination = { id: string; label: string };
export type Departement = Destination & { communes: Destination[] };

/** Un identifiant et un libellé par zone active. Ne pas sérialiser deux URL
 * avec les mêmes identifiants pour chacune des communes de l'accueil. */
export function destinationsAccueil(zones: readonly Zone[], lang: Lang): Departement[] {
  function option(zone: Zone): Destination {
    return { id: zone.id, label: libelleZone(zone, lang) };
  }
  return zones.filter(z => z.level === "depatman" && !z.parent_id).map(dep => ({
    ...option(dep),
    communes: zones.filter(z => z.level === "komin" && z.parent_id === dep.id).map(option),
  }));
}
