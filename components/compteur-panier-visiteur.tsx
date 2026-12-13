"use client";

import { useSyncExternalStore } from "react";
import { CLE_PANIER_VISITEUR, lirePanierVisiteur } from "@/lib/panier-visiteur";
import { stockageSession } from "@/lib/rechargement-chunk";

function abonner(rappeler: () => void) {
  window.addEventListener(CLE_PANIER_VISITEUR, rappeler);
  window.addEventListener("pageshow", rappeler);
  return () => {
    window.removeEventListener(CLE_PANIER_VISITEUR, rappeler);
    window.removeEventListener("pageshow", rappeler);
  };
}

// Les références validées ne contiennent pas de virgules. La chaîne est stable
// entre deux lectures, contrairement au tableau retourné par JSON.parse.
const instantane = () => lirePanierVisiteur(stockageSession()).join(",");
export function usePanierVisiteur() {
  return useSyncExternalStore(abonner, instantane, () => "");
}

export function CompteurPanierVisiteur({ mobile = false }: { mobile?: boolean }) {
  const refs = usePanierVisiteur();
  if (!refs) return null;
  return (
    <span className={mobile ? "barre-nav-compteur numeric" : "numeric absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-brand px-1 text-xs font-extrabold text-on-brand"}>
      {refs.split(",").length}
    </span>
  );
}
