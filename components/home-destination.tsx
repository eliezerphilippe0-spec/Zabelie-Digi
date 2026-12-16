"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CLE_DESTINATION, destinationActive, initial, lectureOnglet, liensDestination, type ChoixVisite } from "@/lib/destination-visite";
import type { Departement } from "@/lib/home-destinations";
import type { HomeCopy } from "@/lib/home-copy";
import { Icone } from "@/components/icone";

/** Le lien change, jamais le cookie de localisation. Aucune coordonnée d'un proche ici. */
export function HomeDestination({ zones, labels, catalogue, guide, commune }: {
  zones: Departement[]; labels: HomeCopy; catalogue: string; guide: string; commune: string;
}) {
  // Le lien direct fonctionne dès le HTML. Réserver la place du sélecteur,
  // puis monter ses options à la restauration de l'onglet, en une seule passe.
  const [restauree, setVisite] = useState<ChoixVisite | null>(null);
  const visite = restauree ?? initial;
  useEffect(() => {
    const restaurer = () => setVisite(lectureOnglet());
    restaurer();
    window.addEventListener("pageshow", restaurer);
    return () => window.removeEventListener("pageshow", restaurer);
  }, []);
  function changer(modif: Partial<ChoixVisite>) {
    const v = { ...visite, ...modif };
    setVisite(v);
    try { sessionStorage.setItem(CLE_DESTINATION, JSON.stringify(v)); }
    catch { /* Navigation en mémoire, y compris si le stockage est bloqué. */ }
  }
  const { proche } = visite;
  const choix = proche ? visite.ailleurs : visite.ici;
  const destination = destinationActive(zones, choix);
  function choisirLieu(id: string) {
    const href = liensDestination(zones, id)?.href ?? "";
    changer(proche ? { ailleurs: href } : { ici: href });
  }
  const selectId = "home-commune";
  return (
    <div className="home-destination">
      <div className="home-intent">
        <button type="button" aria-pressed={!proche} onClick={() => changer({ proche: false })}>
          <Icone taille={16}><circle cx="12" cy="8" r="4" /><path d="M4 21v-2a8 6 0 0 1 16 0v2" /></Icone>
          {labels.here}
        </button>
        <button type="button" aria-pressed={proche} onClick={() => changer({ proche: true })}>
          <Icone taille={16}><path d="M3 8h18v4H3zM5 12v9h14v-9M12 8v13M12 8C1 8 5-3 12 8Zm0 0C23 8 19-3 12 8Z" /></Icone>
          {labels.relative}
        </button>
      </div>
      <div className="home-destination-actions">
        {zones.length > 0 && (
          <label className="home-locality" htmlFor={selectId}>
            <Icone taille={16}><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></Icone>
            <span className="sr-only">{labels.choose}</span>
            <select className="champ" id={selectId} disabled={!restauree} value={destination?.id ?? ""}
              onChange={e => choisirLieu(e.target.value)}>
              <option value="">{commune}</option>
              {restauree && zones.map(dep => (
                <optgroup label={dep.label} key={dep.id}>
                  <option value={dep.id}>{dep.label} · {labels.all}</option>
                  {dep.communes.map(v => <option key={v.id} value={v.id}>{v.label}</option>)}
                </optgroup>
              ))}
            </select>
          </label>
        )}
        <Link href={proche ? (destination?.proche ?? "/catalogue?univers=objets") : (destination?.href ?? "/catalogue")}
          prefetch={false} className="bouton bouton-primaire bouton-compact">
          {proche ? labels.objects : catalogue}
          <span aria-hidden="true">→</span>
        </Link>
      </div>
      {proche && <div className="home-guide text-sm leading-relaxed">
        <p>{labels.hint}</p>
        <Link className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4" href={guide}>{labels.guide}</Link>
      </div>}
      <noscript><a className="inline-flex min-h-11 items-center underline" href={guide}>{labels.relative}</a></noscript>
    </div>
  );
}
