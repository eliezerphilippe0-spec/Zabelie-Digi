"use client";

import { useSyncExternalStore } from "react";
import { CLE_PANIER_VISITEUR, lirePanierVisiteur } from "@/lib/panier-visiteur";
import { CLE_PANIER_APPAREIL, panierActif, purgerPanierExpire } from "@/lib/panier-visiteur-memoire";

function abonner(rappeler: () => void) {
  let minuterie: number | undefined;
  function synchroniser() {
    window.clearTimeout(minuterie);
    purgerPanierExpire();
    const { expiration } = panierActif();
    if (expiration) minuterie = window.setTimeout(synchroniser, Math.max(0, expiration - Date.now()));
    rappeler();
  }
  function changement(event: StorageEvent) {
    if (event.key === null || event.key === CLE_PANIER_APPAREIL) synchroniser();
  }
  synchroniser();
  window.addEventListener(CLE_PANIER_VISITEUR, synchroniser);
  window.addEventListener("storage", changement);
  window.addEventListener("pageshow", synchroniser);
  document.addEventListener("visibilitychange", synchroniser);
  return () => {
    window.clearTimeout(minuterie);
    window.removeEventListener(CLE_PANIER_VISITEUR, synchroniser);
    window.removeEventListener("storage", changement);
    window.removeEventListener("pageshow", synchroniser);
    document.removeEventListener("visibilitychange", synchroniser);
  };
}

// Les références validées ne contiennent pas de virgules. La chaîne est stable
// entre deux lectures, contrairement au tableau retourné par JSON.parse.
function instantane() {
  const { stockage, expiration } = panierActif();
  return `${expiration ?? ""}|${lirePanierVisiteur(stockage).join(",")}`;
}
export function usePanierVisiteur() {
  const [date, selection] = useSyncExternalStore(abonner, instantane, () => "|").split("|");
  return { selection, expiration: date ? Number(date) : null };
}

export function CompteurPanierVisiteur({ mobile = false }: { mobile?: boolean }) {
  const { selection: refs } = usePanierVisiteur();
  if (!refs) return null;
  return (
    <span className={mobile ? "barre-nav-compteur numeric" : "numeric absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-brand px-1 text-xs font-extrabold text-on-brand"}>
      {refs.split(",").length}
    </span>
  );
}
