"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import type { ChoixAlertes, EspaceAlertes } from "@/lib/alertes-achat";
import { EVENEMENT_ALERTES, ouvrirAlertes, sauverAlertes } from "@/lib/alertes-achat-local";

function abonner(actualiser: () => void) {
  window.addEventListener("storage", actualiser);
  window.addEventListener(EVENEMENT_ALERTES, actualiser);
  window.addEventListener("pageshow", actualiser);
  return () => {
    window.removeEventListener("storage", actualiser);
    window.removeEventListener(EVENEMENT_ALERTES, actualiser);
    window.removeEventListener("pageshow", actualiser);
  };
}

function instantane(cle: string) {
  try {
    return localStorage.getItem(cle);
  } catch {
    return "";
  }
}

type Lecture = { cle: string; brut: string | null; choix: ChoixAlertes | null };
export function useAlertesAchat(espace: EspaceAlertes) {
  const brut = useSyncExternalStore(abonner, () => instantane(espace.cle), () => undefined);
  const [lecture, setLecture] = useState<Lecture>();
  const [erreur, setErreur] = useState(false);
  const [attente, setAttente] = useState(false);

  useEffect(() => {
    if (brut === undefined) return;
    let actif = true;
    void ouvrirAlertes(espace, brut).then(choix => {
      if (actif) setLecture({ cle: espace.cle, brut, choix });
    });
    return () => { actif = false; };
  }, [brut, espace]);

  async function modifier(calculer: () => ChoixAlertes | Promise<ChoixAlertes | null>) {
    if (attente || brut === undefined) return;
    setAttente(true);
    setErreur(false);
    try {
      const suite = await calculer();
      if (!suite || !await sauverAlertes(localStorage, espace, brut, suite)) setErreur(true);
    } catch {
      setErreur(true);
    } finally {
      setAttente(false);
    }
  }

  const choix = lecture?.cle === espace.cle && lecture.brut === brut ? lecture.choix : undefined;
  return { choix, erreur, attente, modifier };
}
