import { Prix } from "@/components/prix";
import type { libellesPanierVisiteur } from "@/lib/panier-visiteur-libelles";
import type { RecapitulatifPanier } from "@/lib/panier-recapitulatif";

export function PanierVendeurs({ recap, texte }: {
  recap: RecapitulatifPanier;
  texte: ReturnType<typeof libellesPanierVisiteur>;
}) {
  return (
    <>
      {recap.vendeurs.length > 1 && (
        <ul className="space-y-1 text-sm">
          {recap.vendeurs.map(({ nom, nombre, total }, i) => (
            <li key={i} className="flex flex-wrap justify-between gap-x-3">
              <span className="wrap-anywhere">{nom || texte.vendeur} · {nombre} {nombre === 1 ? texte.article : texte.articles}</span>
              <Prix montant={total} />
            </li>
          ))}
        </ul>
      )}
      <p className="text-xs text-mist">{texte.prix}</p>
    </>
  );
}
