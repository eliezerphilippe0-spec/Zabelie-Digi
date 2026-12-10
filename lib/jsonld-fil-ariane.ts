import type { Lang } from "./i18n";
import { metaLangue } from "./langue-url";
import { siteUrl } from "./site-url";

/**
 * JSON-LD `BreadcrumbList` — UNE fonction pour la fiche produit, la boutique,
 * le catalogue filtré et les guides (lot SEO du 2026-12-09 : aucun fil
 * d'Ariane balisé sur le site).
 *
 * Chaque étape reçoit son chemin SANS préfixe (`/produit/x`, `/catalogue?cat=…`)
 * et son URL absolue est la CANONIQUE de la langue servie, calculée par
 * `metaLangue` comme la balise `canonical` des pages elles-mêmes : `/ht/…` ou
 * `/fr/…`, et `/fr/…` pour une page servie en en/es. Un chemin déjà propre à
 * une langue (`/guides/ht/…`, via `guideMeta`) passe tel quel.
 *
 * Les libellés viennent de l'appelant, traduits par `t()` (Accueil,
 * Catalogue, Guides) ou tirés des données affichées (nom du produit, du
 * rayon, de la boutique) : le balisage ne dit que ce que la page montre.
 */
export type EtapeFil = { nom: string; chemin: string };

export function jsonLdFilAriane(etapes: EtapeFil[], lang: Lang): Record<string, unknown> {
  const base = siteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: etapes.map((etape, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: etape.nom,
      item: `${base}${metaLangue(etape.chemin, lang).alternates.canonical}`,
    })),
  };
}

/** Le `<script>` JSON-LD sans `<` littéral (même échappement que la fiche produit). */
export const jsonLdTexte = (donnees: Record<string, unknown>) => JSON.stringify(donnees).replace(/</g, "\\u003c");
