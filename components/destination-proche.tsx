"use client";

import { useEffect, useState } from "react";
import { HOME_COPY } from "@/lib/home-copy";
import { lectureOnglet, pourUnProche } from "@/lib/destination-visite";
import type { Lang } from "@/lib/i18n";

export function DestinationProche({ lang, zd, zk }: { lang: Lang; zd?: string | null; zk?: string | null }) {
  const [actif, setActif] = useState(false);
  useEffect(() => {
    const verifier = () => setActif(pourUnProche(lectureOnglet(), zd, zk));
    verifier();
    window.addEventListener("pageshow", verifier);
    return () => window.removeEventListener("pageshow", verifier);
  }, [zd, zk]);
  if (!actif) return null;
  const c = HOME_COPY[lang];
  return <p className="mt-2 text-sm text-mist"><strong className="text-cloud">{c.relative}</strong> · {c.handover}</p>;
}
