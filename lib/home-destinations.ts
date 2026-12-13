import { catalogueHref } from "./catalogue-query";
import { libelleZone, type Zone } from "./zones";
import type { Lang } from "./i18n";

export type Destination = { label: string; href: string; proche: string };
export type Departement = Destination & { communes: Destination[] };

/** Le choix reste explicite. On ne déduit ni adresse ni disponibilité de la zone. */
export function destinationsAccueil(zones: readonly Zone[], lang: Lang): Departement[] {
  function option(zone: Zone, zd: string, zk?: string): Destination {
    return {
      label: libelleZone(zone, lang),
      href: catalogueHref({ zd, zk }),
      proche: catalogueHref({ zd, zk, univers: "objets" }),
    };
  }
  return zones.filter(z => z.level === "depatman" && !z.parent_id).map(dep => ({
    ...option(dep, dep.id),
    communes: zones.filter(z => z.level === "komin" && z.parent_id === dep.id)
      .map(zone => option(zone, dep.id, zone.id)),
  }));
}
