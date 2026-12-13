"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { usePanierVisiteur } from "@/components/compteur-panier-visiteur";
import { MessageErreur } from "@/components/message-erreur";
import { Prix } from "@/components/prix";
import { appelSession } from "@/lib/appel-session";
import { stockageSession } from "@/lib/rechargement-chunk";
import { modifierPanierVisiteur, reprendrePanierVisiteur, type OffreVisiteur } from "@/lib/panier-visiteur";
import type { libellesPanierVisiteur } from "@/lib/panier-visiteur-libelles";
import { offresDuPanierVisiteur } from "@/lib/panier-visiteur-serveur";

type Lecture = { selection: string; offres: OffreVisiteur[] | null; essai: number };

export function PanierVisiteur({
  compte,
  presents = [],
  texte,
  children,
}: {
  compte?: string;
  presents?: string[];
  texte: ReturnType<typeof libellesPanierVisiteur>;
  children?: ReactNode;
}) {
  const router = useRouter();
  const selection = usePanierVisiteur();
  const [lecture, setLecture] = useState<Lecture>();
  const [essai, setEssai] = useState(0);
  const [fusion, setFusion] = useState(false);
  const [erreur, setErreur] = useState(false);

  useEffect(() => {
    if (!selection || fusion) return;
    let actif = true;
    function terminer(offres: OffreVisiteur[] | null) {
      if (actif) setLecture({ selection, offres, essai });
    }
    void offresDuPanierVisiteur(selection.split(",")).then(terminer, () => terminer(null));
    return () => { actif = false; };
  }, [selection, fusion, essai]);

  if (!selection) return children;
  const ids = selection.split(",");
  const offres = lecture?.selection === selection && lecture.essai === essai ? lecture.offres : undefined;
  const disponibles = offres?.map(o => o.id) ?? [];

  async function importer() {
    if (fusion || !compte) return;
    setFusion(true);
    setErreur(false);
    try {
      const complet = await reprendrePanierVisiteur(disponibles, async (productId) => {
        const issue = await appelSession("/api/panier", { productId, compteAttendu: compte });
        if (issue.etat === "ok" && issue.data?.ok === true) return "ok";
        if (issue.etat === "refus" && issue.statut === 422) return "refus";
        return "interruption";
      }, stockageSession());
      setErreur(!complet);
    } catch {
      setErreur(true);
    } finally {
      setFusion(false);
      router.refresh();
    }
  }

  return (
    <section className="mt-6 space-y-3 rounded-xl border border-line bg-surface/40 p-4">
      <h2 className="titre-bloc">{texte.titre}</h2>
      <p className="text-sm text-mist">{compte ? texte.compte : texte.local}</p>
      {fusion || offres === undefined ? (
        <p role="status">{fusion ? texte.ajout : texte.chargement}</p>
      ) : offres === null ? (
        <div>
          <MessageErreur>{texte.erreur}</MessageErreur>
          <button type="button" className="bouton bouton-secondaire mt-2" onClick={() => setEssai(essai + 1)}>{texte.recharger}</button>
        </div>
      ) : (
        <ul className="divide-y divide-line">
          {ids.map((id, i) => {
            const offre = offres.find(o => o.id === id);
            return (
              <li key={id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3">
                <div className="min-w-0 basis-full sm:flex-1">
                  {offre ? (
                    <>
                      <Link href={`/produit/${offre.slug}`} className="inline-flex min-h-11 items-center wrap-anywhere font-semibold hover:underline">
                        {offre.title}
                      </Link>
                      {offre.creator && <p className="text-sm text-mist">{texte.par} {offre.creator}</p>}
                      {presents.includes(id) && <p className="text-sm text-success-text">{texte.deja}</p>}
                    </>
                  ) : <p>{texte.indisponible}</p>}
                </div>
                {offre && <Prix montant={offre.priceHTG} />}
                <button type="button" className="bouton bouton-texte bouton-compact"
                  onClick={() => setErreur(!modifierPanierVisiteur(stockageSession(), id, "retrait"))}>
                  {texte.retirer}<span className="sr-only"> {offre?.title ?? i + 1}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
      {erreur && <MessageErreur>{texte.echec}</MessageErreur>}
      <div className="flex flex-wrap items-center gap-2">
        {compte ? (
          disponibles.length > 0 && (
            <button type="button" className="bouton bouton-secondaire" disabled={fusion} onClick={importer}>
              {texte.importer}
            </button>
          )
        ) : <Link href="/connexion?next=%2Fpanier" className="bouton bouton-primaire">{texte.connexion}</Link>}
        <Link href="/catalogue" className="bouton bouton-texte">{texte.poursuivre}</Link>
      </div>
    </section>
  );
}
