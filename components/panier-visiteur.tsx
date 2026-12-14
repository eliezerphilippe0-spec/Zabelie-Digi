"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { usePanierVisiteur } from "@/components/compteur-panier-visiteur";
import { MessageErreur } from "@/components/message-erreur";
import { Prix } from "@/components/prix";
import { appelSession } from "@/lib/appel-session";
import { modifierPanierVisiteur, reprendrePanierVisiteur } from "@/lib/panier-visiteur";
import { effacerPanierVisiteur, memoriserPanier, panierActif } from "@/lib/panier-visiteur-memoire";
import { estOffreEssai } from "@/lib/offre-essai";
import { PanierVendeurs } from "@/components/panier-vendeurs";
import type { libellesPanierVisiteur } from "@/lib/panier-visiteur-libelles";
import { offresDuPanierVisiteur } from "@/lib/panier-visiteur-serveur";

type Reponse = Awaited<ReturnType<typeof offresDuPanierVisiteur>>;
type Lecture = { selection: string; resultat: Reponse; essai: number; revisions: string[] };

export function PanierVisiteur({
  compte,
  presents = [],
  texte,
  ouvert,
  children,
}: {
  compte?: string;
  presents?: string[];
  texte: ReturnType<typeof libellesPanierVisiteur>;
  ouvert: boolean;
  children?: ReactNode;
}) {
  const router = useRouter();
  const { selection, expiration } = usePanierVisiteur();
  const [lecture, setLecture] = useState<Lecture>();
  const [essai, setEssai] = useState(0);
  const [fusion, setFusion] = useState(false);
  const [erreur, setErreur] = useState(false);
  const [erreurMemoire, setErreurMemoire] = useState(false);

  useEffect(() => {
    if (!selection || fusion) return;
    let actif = true;
    function terminer(resultat: Reponse) {
      if (!actif) return;
      // Les prix précédents restent en mémoire vive pendant cet affichage uniquement.
      setLecture(avant => {
        const revisions = resultat?.offres.filter(o => {
          const prix = avant?.resultat?.offres.find(v => v.id === o.id)?.priceHTG;
          return prix !== undefined && prix !== o.priceHTG;
        }).map(o => o.id) ?? [];
        return { selection, resultat, essai, revisions };
      });
    }
    void offresDuPanierVisiteur(selection.split(",")).then(terminer, () => terminer(null));
    return () => { actif = false; };
  }, [selection, fusion, essai]);

  if (!selection) return children;
  const ids = selection.split(",");
  const resultat = lecture?.selection === selection && lecture.essai === essai ? lecture.resultat : undefined;
  const disponibles = resultat?.offres.filter(o => !estOffreEssai(o.slug)).map(o => o.id) ?? [];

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
      }, panierActif().stockage);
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
      <h2 className="titre-bloc">{expiration ? texte.appareil : texte.titre} · {ids.length} {ids.length === 1 ? texte.article : texte.articles}</h2>
      {fusion || resultat === undefined ? (
        <p role="status">{fusion ? texte.ajout : texte.chargement}</p>
      ) : resultat === null ? (
        <div>
          <MessageErreur>{texte.erreur}</MessageErreur>
          <button type="button" className="bouton bouton-secondaire mt-2" onClick={() => setEssai(essai + 1)}>{texte.recharger}</button>
        </div>
      ) : (
        <>
        <ul className="divide-y divide-line">
          {ids.map((id, i) => {
            const offre = resultat.offres.find(o => o.id === id);
            return (
              <li key={id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3">
                <div className="min-w-0 basis-full sm:flex-1">
                  {offre ? (
                    <>
                      <Link href={`/produit/${offre.slug}`} className="inline-flex min-h-11 items-center wrap-anywhere font-semibold hover:underline">
                        {offre.title}
                      </Link>
                      {offre.creator && <p className="text-sm text-mist">{texte.par} {offre.creator}</p>}
                      {estOffreEssai(offre.slug) && <p className="text-sm font-semibold">{texte.essai}</p>}
                      {lecture?.revisions.includes(id) && <p role="status" className="text-sm font-semibold">{texte.revise}</p>}
                      {presents.includes(id) && <p className="text-sm text-success-text">{texte.deja}</p>}
                    </>
                  ) : <p>{texte.indisponible}</p>}
                </div>
                {offre && <Prix montant={offre.priceHTG} />}
                <button type="button" className="bouton bouton-texte bouton-compact"
                  onClick={() => setErreurMemoire(!modifierPanierVisiteur(panierActif().stockage, id, "retrait"))}>
                  {texte.retirer}<span className="sr-only"> {offre?.title ?? i + 1}</span>
                </button>
              </li>
            );
          })}
        </ul>
        {resultat.recap.nombre > 0 && (
          <div className="space-y-2 border-t border-line pt-3">
            <div className="flex flex-wrap items-center justify-between gap-x-2 font-semibold">
              <span>{texte.sousTotal} · {resultat.recap.nombre} {resultat.recap.nombre === 1 ? texte.article : texte.articles}</span>
              <Prix montant={resultat.recap.total} className="text-xl" />
            </div>
            <PanierVendeurs recap={resultat.recap} texte={texte} />
            {!ouvert && resultat.recap.total > 0 && <p className="text-sm font-semibold">{texte.ferme}</p>}
          </div>
        )}
        <button type="button" className="bouton bouton-texte bouton-compact" onClick={() => setEssai(essai + 1)}>{texte.recharger}</button>
        </>
      )}
      {erreur && <MessageErreur>{texte.echec}</MessageErreur>}
      {disponibles.length > 0 && <p className="text-sm text-mist">{compte ? texte.compte : texte.local}</p>}
      <div className="flex flex-wrap items-center gap-2">
        {compte ? (
          disponibles.length > 0 && (
            <button type="button" className="bouton bouton-secondaire" disabled={fusion} onClick={importer}>
              {texte.importer}
            </button>
          )
        ) : disponibles.length > 0 && <Link href="/connexion?next=%2Fpanier" className="bouton bouton-primaire">{texte.connexion}</Link>}
        <Link href="/catalogue" className="bouton bouton-texte">{texte.poursuivre}</Link>
      </div>
      <div className="space-y-1 border-t border-line pt-3 text-sm">
        {expiration ? (
          <p className="text-mist">
            {texte.echeance} <time dateTime={new Date(expiration).toISOString()}>
              {new Date(expiration).toLocaleString(texte.langue, { dateStyle: "medium", timeStyle: "short" })}
            </time>.
          </p>
        ) : !compte && (
          <>
            <p className="text-mist">{texte.prudence}</p>
            <button type="button" className="bouton bouton-secondaire bouton-compact" disabled={fusion}
              onClick={() => setErreurMemoire(!memoriserPanier())}>{texte.memoriser}</button>
          </>
        )}
        <button type="button" className="bouton bouton-texte bouton-compact" disabled={fusion}
          onClick={() => setErreurMemoire(!effacerPanierVisiteur(expiration))}>{texte.effacer}</button>
        {erreurMemoire && <MessageErreur>{texte.echecMemoire}</MessageErreur>}
      </div>
    </section>
  );
}
