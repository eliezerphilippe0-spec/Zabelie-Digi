import { createHash } from "node:crypto";

/** Deux empreintes distinctes. La clé de rangement seule ne permet pas de
 * rouvrir la sélection d'un autre compte sur un navigateur partagé. */
export function espaceAlertes(compte: string) {
  const empreinte = (usage: string) => createHash("sha256").update("alertes-achat:v1:" + usage + ":" + compte).digest("hex");
  return { cle: "zabelie:alertes-achat:v1:" + empreinte("index"), portee: empreinte("compte") };
}
