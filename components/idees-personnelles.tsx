"use client";

import Link from "next/link";
import { useState, useEffect, type ReactNode } from "react";
import { Icone } from "@/components/icone";
import { Prix } from "@/components/prix";
import { OFFLINE_KEY, readOfflineListings } from "@/lib/marketplace-offline";
import { selonConsultations, type Apercu } from "@/lib/decouvertes";
import type { DecouverteCopy } from "@/lib/decouvertes-copy";

/** Consentement ponctuel. Ni historique ni préférences transmis au serveur. */
export function IdeesPersonnelles({ offres, texte, children }: {
  offres: Apercu[]; texte: DecouverteCopy; children: ReactNode;
}) {
  const [visites, choisir] = useState<{ slug: string }[] | null>(null);
  useEffect(() => {
    const masquer = () => choisir(null);
    const actualiser = (e: StorageEvent) => { if (e.key === null || e.key === OFFLINE_KEY) masquer(); };
    window.addEventListener("storage", actualiser);
    window.addEventListener("pagehide", masquer);
    return () => {
      window.removeEventListener("storage", actualiser);
      window.removeEventListener("pagehide", masquer);
    };
  }, []);
  function basculer() {
    if (visites) return choisir(null);
    try {
      choisir(readOfflineListings(localStorage.getItem(OFFLINE_KEY)).map(({ slug }) => ({ slug })));
    } catch { choisir([]); }
  }
  const suggestions = selonConsultations(offres, visites ?? []);
  const personnalisation = (
    <section className="decouvertes-idees mt-5 min-w-0 sm:mt-7">
      <div className="decouvertes-accord">
        <div className="max-w-xl">
          <h2 className="titre-bloc flex items-center gap-2">
            <Icone taille={20}>
              <path d="M3 4v5h5M3 9a9 9 0 1 1 0 6M12 7v5l3 2" />
            </Icone>
            {texte.heading}
          </h2>
          <p id="idees-confidentialite" className="mt-1 text-sm text-pretty text-mist">{texte.privacy}</p>
        </div>
        <button type="button" className="bouton bouton-secondaire bouton-compact whitespace-normal"
          aria-expanded={!!visites} aria-describedby="idees-confidentialite" aria-controls="idees"
          onClick={basculer}>{visites ? texte.stop : texte.action}</button>
      </div>
      <div id="idees" aria-live="polite">
        {visites && (suggestions.length > 0 ? (
          <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {suggestions.map(({ p, motif }) => (
              <li key={p.slug} className="min-w-0">
                <Link href={p.href} prefetch={false}
                  className="group flex h-full flex-col gap-1 rounded-card border border-line bg-surface p-4 hover:border-cloud">
                  <span className="text-xs font-semibold text-mist">{motif === "category" ? texte.category : motif === "topic" ? texte.topic : texte.kind}</span>
                  <span className="break-words font-bold underline-offset-4 group-hover:underline">{p.title}</span>
                  <span className="break-words text-sm text-mist">{p.creator} · {p.category}</span>
                  <span className="mt-auto flex items-center justify-between pt-3">
                    <Prix montant={p.priceHTG} />
                    <Icone taille={16}><path d="M5 19 19 5M6 5h13v13" /></Icone>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : <p className="mt-3 text-sm">{texte.none}</p>)}
      </div>
    </section>
  );

  // Avec une seule offre, aucune autre référence ne peut être suggérée.
  // L'offre précède alors le consentement, y compris dans l'ordre de tabulation.
  if (offres.length === 1) {
    return <div className="decouvertes-duo">{children}{personnalisation}</div>;
  }
  return <>{personnalisation}{!suggestions.length && children}</>;
}
