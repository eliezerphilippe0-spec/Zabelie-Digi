import { UUID_RE } from "@/lib/collections";
import type { Lang } from "@/lib/i18n";
import { espaceAlertes } from "@/lib/alertes-achat-compte";
import { libellesAlertes } from "@/lib/alertes-achat-libelles";
import { BoutonAlertePrix } from "@/components/bouton-alerte-prix";

export function AlertePrix({ compte, id, lang }: { compte?: string; id: string; lang: Lang }) {
  if (!UUID_RE.test(id)) return null;
  const espace = compte ? espaceAlertes(compte) : null;
  const { titre, portee, suivre, arreter, entrer, limite, erreur } = libellesAlertes(lang);
  return <BoutonAlertePrix key={espace?.cle ?? "guest"} id={id} espace={espace}
    texte={{ titre, portee, suivre, arreter, entrer, limite, erreur }} />;
}
