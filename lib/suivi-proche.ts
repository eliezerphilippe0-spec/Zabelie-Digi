import { createHash, randomBytes } from "node:crypto";
import type { EtatRemise } from "./fulfillment";

export function nouveauLien() {
  return randomBytes(32).toString("hex");
}
export function empreinteLien(valeur: unknown) {
  if (typeof valeur !== "string" || !/^[a-f0-9]{64}$/.test(valeur)) return null;
  return createHash("sha256").update(valeur).digest("hex");
}
export function etatPublic(etat: unknown) {
  if (etat === "awaiting_shipment" || etat === "shipped" || etat === "received") return etat;
  return null;
}
export function etapeAchat(statut: string, suivi?: EtatRemise) {
  if (statut !== "paid" && statut !== "disputed") return null;
  if (statut === "disputed" || suivi === "disputed_by_buyer" || suivi === "action_required") return "support";
  if (suivi === "shipped") return "check";
  if (suivi === "awaiting_shipment") return "plan";
  return null;
}
