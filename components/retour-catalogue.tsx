"use client";

import Link from "next/link";
import { useEffect, useSyncExternalStore, type ReactNode } from "react";
import { lireRetour } from "@/lib/recherches-catalogue";
import { mesurerParcours } from "@/lib/mesure-parcours";

const CLE = "zabelie:retour-catalogue";
const REPRISE = "zabelie:reprendre-catalogue";

function slugOffre(chemin: string) {
  return /^(?:\/(?:ht|fr|en|es))?\/(?:produit|decouvrir)\/([^/]+)$/.exec(chemin)?.[1] ?? "";
}

function instantane() {
  try {
    const brut = sessionStorage.getItem(CLE);
    return lireRetour(brut, slugOffre(location.pathname)) ? brut : null;
  } catch {
    return null;
  }
}

const sansAbonnement = () => () => {};

/** Le lien reste un lien GET normal, même sans JS ou avec le stockage coupé. */
export function RetourCatalogue({ children }: { children: ReactNode }) {
  const brut = useSyncExternalStore(sansAbonnement, instantane, () => null);
  const retour = brut ? lireRetour(brut, slugOffre(location.pathname)) : null;
  return (
    <Link className="inline-flex min-h-11 items-center justify-self-start text-sm text-mist hover:text-cloud md:col-span-2"
      href={retour?.href ?? "/catalogue"} prefetch={false}
      onNavigate={() => {
        if (!retour) return;
        try { sessionStorage.setItem(REPRISE, retour.slug); } catch { /* lien seul */ }
      }}>
      {children}
    </Link>
  );
}

/** Un point de retour dans cet onglet, y compris en passant par /decouvrir.
 * Les liens de partage et les URL publiques des produits restent inchangés. */
export function RepereCatalogue({ href }: { href: string }) {
  useEffect(() => {
    const prefixe = /^\/(?:fr|ht|en|es)(?=\/catalogue)/.exec(location.pathname)?.[0] ?? "";
    const source = prefixe + href;
    const noter = (e: MouseEvent) => {
      if (e.button || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      const lien = e.target instanceof Element ? e.target.closest("a") : null;
      if (!lien || lien.origin !== location.origin || lien.target === "_blank") return;
      const slug = slugOffre(lien.pathname);
      if (!slug) return;
      if (new URLSearchParams(location.search).has("q")) mesurerParcours("search_offer_opened", slug);
      try {
        sessionStorage.setItem(CLE, JSON.stringify({ href: source, slug, date: Date.now(), y: Math.max(0, window.scrollY) }));
      } catch { /* navigation sans stockage */ }
    };
    document.addEventListener("click", noter, true);
    const frame = requestAnimationFrame(() => {
      try {
        const slug = sessionStorage.getItem(REPRISE);
        if (!slug) return;
        sessionStorage.removeItem(REPRISE);
        const retour = lireRetour(sessionStorage.getItem(CLE), slug);
        if (retour?.href !== source) return;
        const carte = Array.from(document.querySelectorAll<HTMLAnchorElement>("main a[href]")).find(a => slugOffre(a.pathname) === slug);
        carte?.focus({ preventScroll: true });
        window.scrollTo({ top: retour.y, behavior: "instant" });
      } catch { /* Le navigateur conserve sa position par défaut. */ }
    });
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("click", noter, true);
    };
  }, [href]);
  return null;
}
