"use client";

import { useEffect, useState } from "react";
import { OFFLINE_KEY, readOfflineListings, type OfflineListing } from "@/lib/marketplace-offline";

/** Résumés publics déjà conservés par la consultation hors ligne. Ne jamais
 * présenter un ancien prix comme une offre actuelle sur la page d’accueil. */
export function HomeRecent({ title, erase }: { title: string; erase: string }) {
  const [items, setItems] = useState<OfflineListing[]>([]);
  useEffect(() => {
    function refresh() {
      try { setItems(readOfflineListings(localStorage.getItem(OFFLINE_KEY)).slice(0, 5)); }
      catch { setItems([]); }
    }
    const onStorage = (event: StorageEvent) => {
      if (event.key === OFFLINE_KEY || event.key === null) refresh();
    };
    refresh();
    window.addEventListener("storage", onStorage);
    window.addEventListener("pageshow", refresh);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("pageshow", refresh);
    };
  }, []);
  if (!items.length) return null;
  return (
    <details className="mt-3 border-t border-line pt-2">
      <summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold">{title} ({items.length})</summary>
      <ul>{items.map(o => (
        <li key={o.slug}><a className="flex min-h-11 items-center justify-between gap-4 border-t border-line py-2 text-sm"
          href={`/produit/${encodeURIComponent(o.slug)}`}>
          <span className="break-words">{o.title}</span><span aria-hidden="true">↗</span>
        </a></li>
      ))}</ul>
      <button type="button" className="min-h-11 text-sm text-mist underline" onClick={() => {
        try { localStorage.removeItem(OFFLINE_KEY); } catch { /* Stockage bloqué : masquer sur cette page. */ }
        setItems([]);
      }}>{erase}</button>
    </details>
  );
}
