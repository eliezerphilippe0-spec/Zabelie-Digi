"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { lireConsentement, type Consentement, type EvenementPixel, type IdsPixels } from "@/lib/pixels";
import { chargerPixels, ecrireConsentement } from "@/lib/pixels-client";

type Labels = { text: string; accept: string; refuse: string; privacy: string };

const aucunAbonnement = () => () => {};

/**
 * Pixels du vendeur + bandeau de consentement.
 *
 * Rien ne se charge avant un « oui » explicite. « Non » est retenu 180 jours,
 * comme « oui » : on ne harcèle pas. Le bandeau n'existe que sur les pages
 * d'un vendeur qui a configuré un pixel — ailleurs, aucun bandeau, aucun
 * traceur. Côté serveur, l'état est « serveur » : ni bandeau ni chargement
 * avant que le navigateur ait lu le cookie (pas d'écart d'hydratation).
 */
export function SellerPixels({ ids, evenement, labels }: { ids: IdsPixels; evenement: EvenementPixel; labels: Labels }) {
  const lu = useSyncExternalStore<Consentement | "serveur">(aucunAbonnement, () => lireConsentement(document.cookie), () => "serveur");
  const [choix, setChoix] = useState<Consentement | null>(null);
  const consentement = choix ?? lu;
  const charge = useRef(false);

  useEffect(() => {
    if (consentement !== "oui" || charge.current) return;
    charge.current = true;
    chargerPixels(ids, evenement);
  }, [consentement, ids, evenement]);

  function choisir(oui: boolean) {
    ecrireConsentement(oui);
    setChoix(oui ? "oui" : "non");
  }

  const demander = consentement === "inconnu";
  if (!demander) return null;
  // Sur la fiche, le rappel précède le bandeau lorsqu'il est visible.
  // Sa hauteur inclut le bouton compact (11), les marges internes (2 × 1,5) et le filet.
  return (
    <div role="dialog" aria-live="polite" aria-label={labels.privacy} data-bandeau-pixels
      className="fixed inset-x-3 z-(--z-modal) mx-auto max-w-lg rounded-xl border border-line bg-surface p-4 text-sm shadow-lg
        max-md:[.rappel-achat+&]:[--pixels-rappel:calc(--spacing(14)+1px)]
        [--pixels-bas:calc(var(--barre-nav-h,env(safe-area-inset-bottom,0px))+var(--pixels-rappel,0px)+--spacing(3))]
        bottom-(--pixels-bas) max-h-[calc(100dvh-var(--pixels-bas)-env(safe-area-inset-top,0px)-var(--spacing)*3)]
        overflow-y-auto overscroll-contain">
      <p className="text-cloud">{labels.text} <Link href="/confidentialite#traceurs" className="underline">{labels.privacy}</Link></p>
      <div className="mt-3 flex flex-wrap justify-end gap-2">
        <button type="button" onClick={() => choisir(false)} className="bouton bouton-secondaire bouton-compact">{labels.refuse}</button>
        <button type="button" onClick={() => choisir(true)} className="bouton bouton-primaire bouton-compact">{labels.accept}</button>
      </div>
    </div>
  );
}
