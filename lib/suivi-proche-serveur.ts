"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import { getCurrentUser, requireActiveAccount } from "@/lib/auth";
import { UUID_RE } from "@/lib/collections";
import { empreinteLien, nouveauLien, etatPublic } from "./suivi-proche";

// L'acheteur doit toujours être celui qui a ouvert la page, même si deux
// personnes utilisent l'appareil. La base revérifie le propriétaire.
export async function gererPartage(commande: string, titulaire: string, action: "creer" | "revoquer") {
  if (typeof commande !== "string" || !UUID_RE.test(commande) || (action !== "creer" && action !== "revoquer")) return null;
  try {
    const compte = await getCurrentUser();
    if (!compte || compte.id !== titulaire) return null;
    if (action === "creer" && await requireActiveAccount(compte.id)) return null;
    const lien = action === "creer" ? nouveauLien() : null;
    const { data, error } = await createAdminClient().rpc("zabelie_gerer_suivi_proche", {
      p_commande: commande, p_acheteur: compte.id, p_empreinte: empreinteLien(lien),
    });
    return !error && data === true ? { lien } : null;
  } catch { return null; }
}

export async function consulterPartage(secret: string) {
  const empreinte = empreinteLien(secret);
  if (!empreinte) return null;
  try {
    const { data, error } = await createAdminClient().rpc("zabelie_lire_suivi_proche", { p_empreinte: empreinte });
    return error ? null : etatPublic(data);
  } catch { return null; }
}
