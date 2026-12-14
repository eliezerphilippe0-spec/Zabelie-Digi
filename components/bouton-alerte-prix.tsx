"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId } from "react";
import { Icone } from "@/components/icone";
import { MessageErreur } from "@/components/message-erreur";
import { useAlertesAchat } from "@/components/use-alertes-achat";
import { MAX_ALERTES_PRIX, type EspaceAlertes } from "@/lib/alertes-achat";
import type { TextesAlertes } from "@/lib/alertes-achat-libelles";
import { consulterAlertes } from "@/lib/alertes-achat-serveur";

type Texte = Pick<TextesAlertes, "titre" | "portee" | "suivre" | "arreter" | "entrer" | "limite" | "erreur">;

export function BoutonAlertePrix({ espace, id, texte }: { espace: EspaceAlertes | null; id: string; texte: Texte }) {
  const router = useRouter();
  if (!espace) return (
    <button className="bouton bouton-texte bouton-compact" type="button"
      onClick={() => router.push("/connexion?next=" + encodeURIComponent(location.pathname + location.search + "#alerte-prix"))}>
      {texte.entrer}
    </button>
  );
  return <SuiviPrix espace={espace} id={id} texte={texte} />;
}

function SuiviPrix({ espace, id, texte }: { espace: EspaceAlertes; id: string; texte: Texte }) {
  const { choix, modifier, attente, erreur } = useAlertesAchat(espace);
  const aide = useId();
  const active = choix?.prix.some(p => p.id === id) ?? false;
  const plein = !active && choix?.prix.length === MAX_ALERTES_PRIX;

  function changer() {
    if (!choix || plein) return;
    void modifier(async () => {
      if (active) return { ...choix, prix: choix.prix.filter(p => p.id !== id) };
      const bilan = await consulterAlertes(espace.portee, [id], null);
      const offre = bilan?.offres.find(p => p.id === id);
      return offre ? { ...choix, prix: [...choix.prix, { id, prix: offre.prix }] } : null;
    });
  }

  return (
    <div className="mt-2">
      <div className="flex flex-wrap items-center gap-x-2">
        <button className="bouton bouton-secondaire bouton-compact" type="button" onClick={changer}
          disabled={!choix || plein || attente} aria-pressed={active} aria-describedby={aide}>
          <Icone taille={20}><path d="M4 6v14h16M7 9l5 5 6-6m-5 0h5v5" /></Icone>
          {active ? texte.arreter : texte.suivre}
        </button>
        {(active || plein || choix === null) &&
          <Link className="inline-flex min-h-11 items-center underline" href="/alertes-achat">{texte.titre}</Link>}
      </div>
      <p id={aide} className="mt-1 text-sm text-mist">{plein ? texte.limite : texte.portee}</p>
      {(erreur || choix === null) && <MessageErreur>{texte.erreur}</MessageErreur>}
    </div>
  );
}
