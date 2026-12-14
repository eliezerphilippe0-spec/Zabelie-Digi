"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { appelSession } from "@/lib/appel-session";
import { poserIntentionPanier, reprendreIntentionPanier } from "@/lib/intention-panier";
import { stockageSession } from "@/lib/rechargement-chunk";
import { modifierPanierVisiteur } from "@/lib/panier-visiteur";
import { panierActif } from "@/lib/panier-visiteur-memoire";
import { mesurerParcours } from "@/lib/mesure-parcours";
import { Icone } from "@/components/icone";

/**
 * « Ajouter au panier » — le geste, pas le paiement.
 *
 * Il vit À CÔTÉ du bouton « Payer avec MonCash », qui reste le chemin direct
 * d'un produit unique. Le panier ne remplace rien : il ajoute le cas « je
 * prends plusieurs choses », que la marketplace n'avait pas.
 *
 * L'appel passe par une route serveur, jamais par la base côté client : c'est
 * elle qui vérifie la session, que le produit est publié, et qu'un vendeur
 * n'achète pas chez lui. Un bouton client qui écrirait en base ferait
 * confiance au navigateur pour dire qui il est.
 *
 * Sur la fiche anonyme, le clic ajoute une référence à la sélection du
 * visiteur. Si le navigateur refuse l'écriture, on garde le chemin de secours
 * via la connexion. Assistant et essayage conservent leur chemin serveur.
 */
export function AddToCart({
  productId,
  labels,
  connecte,
}: {
  productId: string;
  connecte?: boolean;
  labels: {
    add: string;
    adding: string;
    added: string;
    seeCart: string;
    signin: string;
    error: string;
  };
}) {
  const router = useRouter();
  const [etat, setEtat] = useState<"repos" | "envoi" | "ajoute">("repos");
  const [msg, setMsg] = useState<string | null>(null);

  async function ajouter(reprise = false) {
    setEtat("envoi");
    setMsg(null);
    if (connecte === false && !reprise && modifierPanierVisiteur(panierActif().stockage, productId, "ajout")) {
      mesurerParcours("search_cart_added", location.pathname.split("/").pop() ?? "");
      setEtat("ajoute");
      return;
    }
    // Même porte que le bouton d'achat (`lib/appel-session.ts`). Le chemin de
    // retour vient de `iciMeme()`, qui garde la query : l'ancienne version
    // lisait `window.location.pathname` seul et ramenait `/catalogue?cat=Beauté`
    // sur `/catalogue` nu après connexion.
    const issue = await appelSession("/api/panier", { productId });

    if (issue.etat === "connexion") {
      // Une reprise ne redirige JAMAIS : l'intention est déjà effacée, et
      // renvoyer vers la connexion ici ferait une boucle. Retour au repos.
      if (reprise) {
        setEtat("repos");
        return;
      }
      // Pas de session : on emmène se connecter plutôt que d'échouer en
      // silence, et on revient ici après — avec le clic noté si la fiche
      // a activé la reprise.
      if (connecte !== undefined) poserIntentionPanier(stockageSession(), productId, Date.now());
      mesurerParcours("search_login_requested", location.pathname.split("/").pop() ?? "");
      router.push(issue.vers);
      return;
    }
    if (issue.etat !== "ok") {
      setMsg((issue.etat === "refus" ? issue.error : null) ?? labels.error);
      setEtat("repos");
      return;
    }
    mesurerParcours("search_cart_added", location.pathname.split("/").pop() ?? "");
    setEtat("ajoute");
    router.refresh();
  }

  // Retour sur la fiche après connexion : l'intention notée au clic est
  // consommée (effacée) ici, et l'ajout part une seule fois.
  useEffect(() => {
    if (connecte === undefined) return;
    if (!reprendreIntentionPanier(stockageSession(), { productId, connecte, maintenant: Date.now() })) return;
    // Hors du corps de l'effet : l'état « envoi » est posé par l'appel, pas
    // par le rendu (react-hooks/set-state-in-effect).
    queueMicrotask(() => void ajouter(true));
    // Une seule lecture par montage, pour ce produit et cet état de session.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productId, connecte]);

  if (etat === "ajoute") {
    return (
      <div className="mt-3 text-center">
        {/* La coche ARRIVE (brief §3.3) : `reveal-mark`, une pulsation d'échelle
            en --motion-slow sur les tokens du thème, rien sous reduced-motion.
            SVG plutôt que le glyphe ✓, dont le dessin dépend de la police. */}
        <p role="status" className="reveal-mark inline-flex items-center gap-1.5 text-sm font-semibold text-success-text">
          <Icone taille={16}><path d="M5 12.5l4.5 4.5L19 7" /></Icone>
          {labels.added}
        </p>
        <a
          href="/panier"
          className="bouton bouton-secondaire bouton-compact mt-2"
        >
          {labels.seeCart}
        </a>
      </div>
    );
  }

  return (
    <div className="mt-3">
      <button
        type="button"
        onClick={() => ajouter()}
        disabled={etat === "envoi"}
        className="bouton bouton-secondaire w-full"
      >
        {etat === "envoi" ? labels.adding : labels.add}
      </button>
      {msg && <p className="mt-2 text-center text-xs text-danger-text">{msg}</p>}
    </div>
  );
}
