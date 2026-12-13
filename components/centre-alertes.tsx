"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { MessageErreur } from "@/components/message-erreur";
import { Prix } from "@/components/prix";
import { useAlertesAchat } from "@/components/use-alertes-achat";
import { AUCUNE_ALERTE, enBaisse, marquerCommeLu, type BilanAlertes, type ChoixAlertes, type EspaceAlertes, type OffreAlerte } from "@/lib/alertes-achat";
import type { TextesAlertes } from "@/lib/alertes-achat-libelles";
import { consulterAlertes } from "@/lib/alertes-achat-serveur";
import { formatHTG } from "@/lib/sample-data";

function Offre({ offre }: { offre: OffreAlerte }) {
  return <div className="min-w-0">
    <Link href={`/produit/${offre.slug}`} className="inline-flex min-h-11 items-center wrap-anywhere font-semibold underline">
      {offre.titre}
    </Link>
    {offre.boutique && <p className="text-sm text-mist">{offre.boutique}</p>}
    <Prix montant={offre.prix} />
  </div>;
}

type Lecture = { choix: ChoixAlertes; tour: number; bilan: BilanAlertes | null };

export function CentreAlertes({ espace, texte }: { espace: EspaceAlertes; texte: TextesAlertes }) {
  const { choix, modifier, attente, erreur } = useAlertesAchat(espace);
  const [lecture, setLecture] = useState<Lecture>();
  const [tour, setTour] = useState(0);
  const active = Boolean(choix && (choix.prix.length || choix.boutiquesDepuis));
  const bilan = choix && lecture?.choix === choix && lecture.tour === tour ? lecture.bilan : undefined;

  // À la reprise de l'onglet, la session et les boutiques suivies peuvent avoir changé.
  useEffect(() => {
    function revalider() { setTour(t => t + 1); }
    function visibilite() { if (document.hidden) setLecture(undefined); else revalider(); }
    window.addEventListener("pageshow", revalider);
    document.addEventListener("visibilitychange", visibilite);
    return () => {
      window.removeEventListener("pageshow", revalider);
      document.removeEventListener("visibilitychange", visibilite);
    };
  }, []);

  useEffect(() => {
    if (!choix || !active || document.hidden) return;
    let courant = true;
    const terminer = (resultat: BilanAlertes | null) => {
      if (courant && !document.hidden) setLecture({ choix, tour, bilan: resultat });
    };
    void consulterAlertes(espace.portee, choix.prix.map(p => p.id), choix.boutiquesDepuis)
      .then(terminer, () => terminer(null));
    return () => { courant = false; };
  }, [choix, active, espace.portee, tour]);

  const effacer = <button type="button" disabled={attente} className="bouton bouton-texte"
    onClick={() => void modifier(() => AUCUNE_ALERTE)}>{texte.effacer}</button>;
  if (choix === undefined) return <p role="status">{texte.verification}</p>;
  if (choix === null) return <><MessageErreur>{texte.illisible}</MessageErreur>{effacer}</>;

  const nouvelles = bilan && (bilan.nouveautes.length || choix.prix.some(p => bilan.offres.some(o => enBaisse(p, o))));
  function changerBoutiques(accord: ChoixAlertes) {
    void modifier(async () => {
      if (accord.boutiquesDepuis) return { ...accord, boutiquesDepuis: null };
      const debut = await consulterAlertes(espace.portee, [], null);
      return debut ? { ...accord, boutiquesDepuis: debut.a } : null;
    });
  }

  return (
    <div className="space-y-7">
      {(erreur || bilan === null) && <MessageErreur>{texte.erreur}</MessageErreur>}
      {active && bilan === undefined && <p role="status">{texte.verification}</p>}
      <section>
        <h2 className="titre-bloc">{texte.prix}</h2>
        <p className="mt-2 text-sm text-mist">{choix.prix.length ? texte.portee : texte.indication}</p>
        {bilan && choix.prix.length > 0 && (
          <ul className="mt-2 divide-y divide-line">
            {choix.prix.map((repere, index) => {
              const offre = bilan.offres.find(o => o.id === repere.id);
              return (
                <li key={repere.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    {enBaisse(repere, offre) && <p className="font-semibold text-success-text">{texte.baisse}</p>}
                    {offre ? <Offre offre={offre} /> : <p>{texte.indisponible}</p>}
                    <p className="text-sm text-mist">{texte.repere} · {formatHTG(repere.prix)}</p>
                  </div>
                  <button type="button" className="bouton bouton-texte bouton-compact" disabled={attente}
                    onClick={() => void modifier(() => ({ ...choix, prix: choix.prix.filter(p => p.id !== repere.id) }))}>
                    {texte.arreter}<span className="sr-only"> {offre?.titre ?? index + 1}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>
      <section id="boutiques" className="scroll-mt-32 border-t border-line pt-5">
        <h2 className="titre-bloc">{texte.boutiques}</h2>
        <p id="portee-boutiques" className="mt-2 text-sm text-mist">{texte.fenetre}</p>
        <button type="button" className="bouton bouton-secondaire mt-3" disabled={attente}
          aria-describedby="portee-boutiques" aria-pressed={!!choix.boutiquesDepuis} onClick={() => changerBoutiques(choix)}>
          {choix.boutiquesDepuis ? texte.couper : texte.activer}
        </button>
        {choix.boutiquesDepuis && bilan && (bilan.nouveautes.length ? (
          <ul className="mt-3 divide-y divide-line">
            {bilan.nouveautes.map(offre => <li className="py-2" key={offre.id}><Offre offre={offre} /></li>)}
          </ul>
        ) : <p role="status" className="mt-2 text-sm text-mist">{texte.rien}</p>)}
      </section>
      {active && <div className="flex flex-wrap items-center gap-2 border-t border-line pt-4">
        {Boolean(nouvelles) && bilan && <button type="button" disabled={attente} className="bouton bouton-secondaire"
          onClick={() => void modifier(() => marquerCommeLu(choix, bilan))}>{texte.lu}</button>}
        <button type="button" className="bouton bouton-secondaire" disabled={attente || bilan === undefined}
          onClick={() => setTour(t => t + 1)}>{texte.actualiser}</button>
        {effacer}
      </div>}
    </div>
  );
}
