"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { MessageErreur } from "@/components/message-erreur";
import type { LibellesAlerteRecherche } from "@/lib/alerte-recherche-libelles";
import { derniereOffre } from "@/lib/alerte-recherche-serveur";
import type { CatalogueUniverse } from "@/lib/catalogue-universes";
import { annonceLocale, filtresDuLien, lireRecherche, rechercheEnregistrable, type RechercheSuivie } from "@/lib/recherches-catalogue";

const CLE = "zabelie:recherche-suivie";
const CHANGEMENT = "zabelie:alerte-recherche";
function ecouter(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(CHANGEMENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(CHANGEMENT, callback);
  };
}
function lire() {
  try { return localStorage.getItem(CLE); } catch { return null; }
}

function modifier(avant: string | null, choix: RechercheSuivie | null) {
  if (lire() !== avant) return false;
  if (choix) localStorage.setItem(CLE, JSON.stringify(choix));
  else localStorage.removeItem(CLE);
  window.dispatchEvent(new Event(CHANGEMENT));
  return true;
}

function permission() {
  if (!window.isSecureContext || window.top !== window || !("Notification" in window)) return "denied";
  return Notification.permission;
}

/** Un avis local n'abonne à aucun service de push. Ni terme, ni lieu, ni URL
 * personnalisée dans le texte ou les données de la notification. */
async function afficher(texte: LibellesAlerteRecherche, choix: RechercheSuivie) {
  const options = { body: texte.nouveaute, tag: "recherche-catalogue", data: { type: "recherche-catalogue" } };
  try {
    const avis = new Notification("Zabelie", options);
    avis.onclick = () => { window.focus(); avis.close(); };
  } catch {
    // Android requiert généralement le service worker installé par le site.
    const inscription = await navigator.serviceWorker?.getRegistration();
    if (!inscription?.active) throw new Error();
    if (lire() === JSON.stringify(choix)) await inscription.showNotification("Zabelie", options);
  }
}

function EtatSuivi({ choix, brut, texte, plusRecente }: {
  choix: RechercheSuivie; brut: string; texte: LibellesAlerteRecherche; plusRecente?: string;
}) {
  const [id, setId] = useState<string | null | undefined>(plusRecente);
  const [echec, setEchec] = useState(false);
  const [attente, setAttente] = useState(false);
  const { href, notification } = choix;
  useEffect(() => {
    if (plusRecente !== undefined) return;
    let active = true;
    derniereOffre(href).then(res => { if (active) setId(res); })
      .catch(() => { if (active) setId(null); });
    return () => { active = false; };
  }, [href, plusRecente]);
  const offre = plusRecente ?? id;
  useEffect(() => {
    const actuelle = lireRecherche(brut);
    if (!offre || !actuelle || permission() !== "granted") return;
    const suivante = annonceLocale(actuelle, offre);
    if (!suivante) return;
    // Réserver la tranche de 24 h avant l'affichage et vérifier le consentement
    // à nouveau si un autre onglet a entre-temps modifié cette recherche.
    Promise.resolve().then(() => {
      if (modifier(brut, suivante)) return afficher(texte, suivante);
    }).catch(() => setEchec(true));
  }, [brut, offre, texte]);

  async function basculer() {
    setAttente(true);
    setEchec(false);
    try {
      if (notification) {
        modifier(brut, { href, date: choix.date });
      } else {
        const accord = permission() === "default" ? await Notification.requestPermission() : permission();
        if (accord !== "granted") { setEchec(true); return; }
        modifier(brut, { ...choix, notification: { dernier: null, annonces: offre ? [offre] : [] } });
      }
    } catch {
      setEchec(true);
    } finally {
      setAttente(false);
    }
  }

  const indisponible = permission() === "denied" || (notification && permission() !== "granted");
  return <>
    <span role="status">{offre ? texte.trouve : offre === null ? texte.indisponible : texte.suivreTitre}</span>
    <details className="order-last w-full text-center">
      <summary className="min-h-11 cursor-pointer py-3 text-sm underline">{texte.canal}</summary>
      <p>{texte.frequence}</p>
      {(indisponible || echec) && <p role="status" className="my-2">{texte.repli}</p>}
      {(!indisponible || notification) && <button type="button" className="bouton bouton-secondaire bouton-compact mt-3"
        disabled={attente || (!notification && offre == null)} onClick={basculer}>
        {notification ? texte.couper : texte.activer}
      </button>}
    </details>
  </>;
}

export function AlerteRecherche({ href, texte, vide, zones, univers, plusRecente }: {
  href: string;
  plusRecente?: string;
  texte: LibellesAlerteRecherche;
  vide: boolean;
  zones: readonly { id: string; label: string }[];
  univers: Record<CatalogueUniverse, string>;
}) {
  const brut = useSyncExternalStore(ecouter, lire, () => undefined);
  const [erreur, setErreur] = useState(false);
  const choix = lireRecherche(brut ?? null);
  const suivie = choix?.href;
  useEffect(() => {
    if (brut == null || suivie) return;
    try {
      modifier(brut, null);
    } catch { /* stockage bloqué */ }
  }, [brut, suivie]);
  if (brut === undefined) return null;
  const possible = vide && href !== suivie && rechercheEnregistrable(href);
  if (!suivie && !possible) return null;

  function changer(enregistrer: boolean) {
    try {
      // Une modification plus récente dans un autre onglet a priorité.
      modifier(brut ?? null, enregistrer ? { href, date: Date.now() } : null);
      setErreur(false);
    } catch {
      setErreur(true);
    }
  }

  const f = suivie ? filtresDuLien(suivie) : null;
  const zone = f && zones.find(z => z.id === (f.zq || f.zk || f.zd));
  const sujet = f && [f.q, f.univers && univers[f.univers], f.cat, f.sous, zone?.label].filter(Boolean).join(" · ");
  return (
    <div className="my-3 w-full max-w-prose text-sm text-mist">
      {suivie && choix && brut && (
        <div className="flex flex-wrap items-center justify-center gap-x-3 rounded-xl border border-line bg-surface p-3">
          <EtatSuivi key={suivie} choix={choix} brut={brut} texte={texte} plusRecente={suivie === href ? plusRecente : undefined} />
          <Link prefetch={false} className="inline-flex min-h-11 min-w-0 items-center wrap-anywhere font-semibold text-cloud underline" href={suivie}>
            {sujet || texte.suivreTitre}
          </Link>
          <button type="button" className="bouton bouton-texte bouton-compact" onClick={() => changer(false)}>{texte.retirer}</button>
        </div>
      )}
      {possible && (
        <details className="text-center">
          <summary className="min-h-11 cursor-pointer py-3 font-semibold text-cloud underline">{texte.suivre}</summary>
          <p className="mb-3 text-sm leading-relaxed">{texte.accord}</p>
          <button type="button" className="bouton bouton-secondaire" onClick={() => changer(true)}>
            {suivie ? texte.remplacer : texte.confirmer}
          </button>
        </details>
      )}
      {erreur && <MessageErreur>{texte.echec}</MessageErreur>}
    </div>
  );
}
