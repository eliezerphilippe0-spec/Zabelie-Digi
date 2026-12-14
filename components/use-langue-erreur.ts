"use client";

import { useSyncExternalStore } from "react";
import { LANG_COOKIE, isLang, type Lang } from "@/lib/i18n";

export function langueErreurClient(source: Pick<Document, "cookie"> = document): Lang {
  try {
    const valeur = source.cookie.split(";")
      .map(part => part.trim())
      .find(part => part.startsWith(`${LANG_COOKIE}=`))
      ?.slice(LANG_COOKIE.length + 1);
    return isLang(valeur) ? valeur : "fr";
  } catch {
    // La frontière doit rester utilisable même si le navigateur bloque les cookies.
    return "fr";
  }
}

// Changer de langue déclenche une navigation. Pas d'écouteur à conserver.
const sansAbonnement = () => () => {};

export function useLangueErreur(): Lang {
  // Le serveur et l'hydratation partagent le même premier rendu en français.
  return useSyncExternalStore<Lang>(sansAbonnement, langueErreurClient, () => "fr");
}
