"use client";

import Link from "next/link";
import { useState, useEffect, type ReactNode } from "react";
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
  return <>
    <section className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-line bg-surface p-4 sm:p-6">
      <div className="max-w-xl">
        <h2 className="titre-bloc">{texte.heading}</h2>
        <p className="mt-2 text-sm text-mist">{texte.privacy}</p>
      </div>
      <button type="button" className="bouton bouton-secondaire whitespace-normal" aria-expanded={!!visites}
        aria-controls="idees" onClick={basculer}>{visites ? texte.stop : texte.action}</button>
    </section>
    <div id="idees" aria-live="polite">
      {visites && (suggestions.length > 0 ? <ul className="mt-5 grid gap-3 md:grid-cols-2">
        {suggestions.map(({ p, motif }) => (
          <li key={p.slug}>
            <Link href={p.href} prefetch={false}
              className="group flex h-full flex-col gap-1 rounded-xl border border-line bg-surface p-4 hover:border-cloud">
              <span className="text-xs font-semibold text-mist">{motif === "category" ? texte.category : motif === "topic" ? texte.topic : texte.kind}</span>
              <span className="break-words font-bold group-hover:underline">{p.title}</span>
              <span className="break-words text-sm text-mist">{p.creator} · {p.category}</span>
              <span className="mt-auto flex justify-between pt-2"><Prix montant={p.priceHTG} /><span aria-hidden="true">↗</span></span>
            </Link>
          </li>
        ))}
      </ul> : <p className="mt-5 text-sm">{texte.none}</p>)}
    </div>
    {!suggestions.length && children}
  </>;
}
