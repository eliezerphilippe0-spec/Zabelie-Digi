"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import type { TexteSuivi } from "@/lib/suivi-proche-libelles";
import { consulterPartage, gererPartage } from "@/lib/suivi-proche-serveur";

export function PartageRemise({ commande, titulaire, creer, c }: {
  commande: string; titulaire: string; creer: boolean; c: TexteSuivi;
}) {
  const [lien, afficher] = useState("");
  const [message, informer] = useState("");
  const [attente, agir] = useTransition();
  const champ = useRef<HTMLInputElement>(null);
  function modifier(action: "creer" | "revoquer") {
    agir(async () => {
      afficher("");
      informer("");
      const r = await gererPartage(commande, titulaire, action).catch(() => null);
      if (!r) return informer(c.error);
      // Le fragment reste dans le navigateur, hors URL des requêtes et référents.
      if (r.lien) afficher(window.location.origin + "/suivi-remise#" + r.lien);
      else informer(c.revoked);
    });
  }
  return <details className="mt-2 max-w-lg text-sm">
    <summary className="min-h-11 cursor-pointer py-3 font-semibold underline">{c.share}</summary>
    <p className="text-mist">{c.notice}</p>
    <div className="flex flex-wrap gap-3">
      {creer && <button type="button" disabled={attente} className="bouton bouton-secondaire bouton-compact" onClick={() => modifier("creer")}>{c.create}</button>}
      <button type="button" disabled={attente} className="min-h-11 underline" onClick={() => modifier("revoquer")}>{c.revoke}</button>
    </div>
    {lien && <div>
      <label className="mt-2 block">{c.share}
        <input className="champ w-full" ref={champ} readOnly value={lien} onFocus={e => e.currentTarget.select()} />
      </label>
      <button type="button" className="min-h-11 underline" onClick={async () => {
        try { await navigator.clipboard.writeText(lien); informer(c.copied); }
        catch { champ.current?.focus(); champ.current?.select(); }
      }}>{c.copy}</button>
    </div>}
    <p role="status">{attente ? c.wait : message}</p>
  </details>;
}

export function EtatPartage({ c, etats }: { c: TexteSuivi; etats: Record<"awaiting_shipment" | "shipped" | "received", string> }) {
  const [etat, afficher] = useState<keyof typeof etats | null | undefined>(undefined);
  const [revision, actualiser] = useState(0);
  useEffect(() => {
    let actif = true;
    function recharger() { afficher(undefined); actualiser(n => n + 1); }
    const secret = window.location.hash.slice(1);
    consulterPartage(secret).then(r => { if (actif) afficher(r); }).catch(() => { if (actif) afficher(null); });
    window.addEventListener("hashchange", recharger);
    return () => { actif = false; window.removeEventListener("hashchange", recharger); };
  }, [revision]);
  return <div className="mt-6 space-y-4 noscript:hidden">
    <p role="status" className="font-semibold">{etat === undefined ? c.wait : etat ? etats[etat] : c.expired}</p>
    {etat && <p>{c.recipient}</p>}
    <button className="bouton bouton-secondaire" type="button" onClick={() => { afficher(undefined); actualiser(n => n + 1); }}>{c.refresh}</button>
  </div>;
}
