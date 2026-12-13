"use client";

import Link from "next/link";
import { createContext, useContext, useRef, useState, type ReactNode } from "react";
import { Prix } from "@/components/prix";
import {
  choisirOffre, MAX_COMPARAISON, offresChoisies,
  type LibellesComparaison, type OffreComparable,
} from "@/lib/comparaison-catalogue";

const Comparaison = createContext<{
  libelles: LibellesComparaison;
  offres: OffreComparable[];
  choix: OffreComparable[];
  basculer: (id: string) => void;
} | null>(null);

// Ce bouton vit à côté du lien de la fiche, jamais dans le lien.
export function ChoixComparaison({ id }: { id: string }) {
  const contexte = useContext(Comparaison);
  const offre = contexte?.offres.find((o) => o.id === id);
  if (!contexte || !offre) return null;
  const { choix, basculer, libelles } = contexte;
  const coche = choix.some((o) => o.id === id);
  return (
    <button
      type="button"
      aria-pressed={coche}
      disabled={!coche && choix.length >= MAX_COMPARAISON}
      onClick={() => basculer(id)}
      className="mt-1 flex min-h-11 items-center justify-center gap-2 rounded-lg text-sm text-mist hover:text-cloud aria-pressed:bg-cloud aria-pressed:text-ink disabled:opacity-50"
    >
      <span aria-hidden="true" className="grid size-4 place-content-center rounded border border-current">{coche ? "✓" : null}</span>
      {libelles.comparer}
      <span className="sr-only"> {offre.titre} · {offre.vendeur}</span>
    </button>
  );
}

function Tableau({ choix, libelles }: { choix: OffreComparable[]; libelles: LibellesComparaison }) {
  function ligne(nom: string, valeur: (o: OffreComparable) => ReactNode) {
    const cellules = choix.map(valeur);
    if (cellules.every((c) => c == null || c === "")) return null;
    return (
      <tbody>
        <tr>
          <th scope="rowgroup" colSpan={choix.length} className="border-t border-line px-2 pt-3 text-xs font-semibold text-mist">{nom}</th>
        </tr>
        <tr>
          {choix.map((o, index) => (
            <td key={o.id} className="px-2 pt-1 pb-3 align-top">
              {cellules[index] == null || cellules[index] === "" ? libelles.absent : cellules[index]}
            </td>
          ))}
        </tr>
      </tbody>
    );
  }
  return (
    <table aria-labelledby="comparaison-titre" className="w-full table-fixed text-left text-sm [overflow-wrap:anywhere]">
      <thead>
        <tr>
          {choix.map((o) => (
            <th scope="col" key={o.id} className="px-2 pb-2 align-top">
              <Link prefetch={false} className="inline-flex min-h-11 items-center underline underline-offset-4" href={o.href}>{o.titre}</Link>
              {o.approchante && <span className="block text-xs font-normal text-mist">{libelles.approchante}</span>}
            </th>
          ))}
        </tr>
      </thead>
      {ligne(libelles.prix, (o) => <Prix montant={o.prix} className="whitespace-normal" />)}
      {ligne(libelles.vendeur, (o) => o.vendeur)}
      {ligne(libelles.type, (o) => o.type)}
      {ligne(libelles.note, (o) => o.note === null ? null : o.note + " (" + o.avis + ")")}
      {ligne(libelles.delai, (o) => o.delai)}
      {ligne(libelles.inclus, (o) => o.inclus.join(" · "))}
      {ligne(libelles.description, (o) => o.description)}
    </table>
  );
}

export function ComparaisonCatalogue({ offres, libelles, children }: {
  offres: OffreComparable[];
  libelles: LibellesComparaison;
  children: ReactNode;
}) {
  const [ids, setIds] = useState<string[]>([]);
  const dialogue = useRef<HTMLDialogElement>(null);
  const choix = offresChoisies(offres, ids);
  const basculer = (id: string) => setIds((precedents) =>
    choisirOffre(offresChoisies(offres, precedents).map((o) => o.id), id)
  );

  if (new Set(offres.map((o) => o.id)).size < 2) return children;
  return (
    <Comparaison.Provider value={{ libelles, offres, choix, basculer }}>
      {children}
      {choix.length > 0 && (
        <div className="sticky bottom-[var(--barre-nav-h,0px)] z-(--z-sticky) mx-auto mt-4 flex max-w-xl items-center justify-between gap-2 border-y border-line bg-surface py-2 text-sm sm:px-4">
          <p role="status" className="numeric">
            {choix.length} / {MAX_COMPARAISON}
            {choix.length === 1 && <span className="ml-2 font-normal">{libelles.encore}</span>}
          </p>
          <button type="button" className="bouton bouton-texte bouton-compact" onClick={() => setIds([])}>{libelles.effacer}</button>
          {choix.length >= 2 && (
            <button type="button" aria-haspopup="dialog" className="bouton bouton-primaire bouton-compact" onClick={() => dialogue.current?.showModal()}>
              {libelles.comparer}
            </button>
          )}
        </div>
      )}
      {choix.length >= 2 && (
        <dialog ref={dialogue} aria-labelledby="comparaison-titre" className="m-auto max-h-[92dvh] w-full max-w-3xl overflow-y-auto overscroll-contain rounded-xl border border-line bg-surface px-2 pb-4 text-cloud backdrop:bg-black/60 sm:px-5">
          <div className="sticky top-0 flex items-center justify-between gap-2 bg-surface px-2 py-3">
            <h2 id="comparaison-titre" className="titre-bloc">{libelles.titre}</h2>
            <button type="button" className="bouton bouton-secondaire bouton-compact" onClick={() => dialogue.current?.close()}>{libelles.fermer}</button>
          </div>
          <Tableau choix={choix} libelles={libelles} />
        </dialog>
      )}
    </Comparaison.Provider>
  );
}
