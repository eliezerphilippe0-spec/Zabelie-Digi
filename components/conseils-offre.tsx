import type { Lang } from "@/lib/i18n";
import { pointsAVerifier, qualiteOffre, type OffreEnSaisie } from "@/lib/qualite-offre";

export function ConseilsOffre({ lang, offre }: { lang: Lang; offre: OffreEnSaisie }) {
  const texte = qualiteOffre[lang];
  return (
    <div className="rounded-xl border border-line p-4 text-sm">
      <p className="font-semibold">{texte.titre}</p>
      <ul className="mt-2 list-disc space-y-1 pl-4 text-mist">
        {pointsAVerifier(offre).map(cle => <li key={cle}>{texte[cle]}</li>)}
      </ul>
    </div>
  );
}
