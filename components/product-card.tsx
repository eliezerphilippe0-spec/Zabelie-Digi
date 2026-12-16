import Link from "next/link";
import type { ProductView } from "@/lib/products";
import { pickByKind } from "@/lib/product-kind";
import { coverUrlAt, COVER_WIDTHS } from "@/lib/product-image";
import { vignettesCarte } from "@/lib/photo-carte";
import { EtatOffre } from "@/components/etat-offre";
import { estSingulier, type Lang } from "@/lib/i18n";
import { titreCarte } from "@/lib/home-sections";
import { CardImage } from "@/components/card-image";
import { Prix } from "@/components/prix";
import { Icone } from "@/components/icone";

export type ProductCardLabels = {
  kindFile: string;
  kindService: string;
  kindPhysical: string;
  by: string;
  sales: string;
  salesOne: string;
  lang: Lang;
  /** Repli quand le titre est vide ou n'est pas un titre (brief §4.3). */
  titleFallback?: string;
  photoMissing?: string;
  detail?: string;
};

const FALLBACK_LABELS: ProductCardLabels = {
  kindFile: "Fichier",
  kindService: "Service",
  kindPhysical: "Physique",
  by: "par",
  sales: "ventes",
  salesOne: "vente",
  lang: "fr",
  titleFallback: "Produit",
};

/**
 * CARTE PRODUIT — accueil premium, Phase 4 (brief §4.4).
 *
 * Ordre imposé : image carrée → nom (2 lignes, ellipse) → prix (Manrope 700,
 * orange de texte) → vendeur (14 px, secondaire). Fond surface, bordure
 * `line` 1 px, rayon `card` (12 px, `--radius-card`), ombre au tap seulement
 * (`active:scale-[0.97]`, pas d'ombre grise permanente). Toute la carte est
 * la cible : ≥ 44 px par construction.
 *
 * Le titre passe par `titreCarte` : jamais une URL brute ni une chaîne vide à
 * l'écran — un repli neutre et une ligne de journal.
 *
 * Ce qui reste de l'ancienne carte, et pourquoi : le badge du TYPE (fichier,
 * service, physique) — c'est une information d'achat, pas une décoration ;
 * et le badge note/ventes, dont la forme s'accorde au compte
 * (`tests/pluriel` P4). Deux étiquettes au plus, jamais orange (`.etiquette`,
 * V-26) ; « Vendeur vérifié » et « Livraison locale » n'y figurent pas.
 *
 * Sur les petites cartes, les deux étiquettes peuvent passer à la ligne
 * ensemble, sans jamais couvrir la photo ni se chevaucher. Une offre seule
 * a la place pour le résumé et le lien de détail, comme en boutique.
 */
export function ProductCard({
  product,
  discovery = false,
  boutique = false,
  single = false,
  priority = false,
  decoding,
  labels = FALLBACK_LABELS,
}: {
  product: ProductView;
  discovery?: boolean;
  boutique?: boolean;
  single?: boolean;
  priority?: boolean;
  decoding?: "sync" | "async";
  labels?: ProductCardLabels;
}) {
  const cover = coverUrlAt(product.coverUrl, COVER_WIDTHS.card);
  const titre = titreCarte(product.title, labels.titleFallback ?? "Produit", undefined, product.slug);
  const resume = product.blurb?.trim();
  const distinct = resume && resume.toLowerCase() !== titre.trim().toLowerCase();

  // Type inconnu : aucun badge, plutôt qu'un badge « Fichier » sur une pièce
  // détachée (l'ancien `else` promettait un téléchargement).
  const type = pickByKind(
    product.kind,
    {
      file: { label: labels.kindFile, dessin: "M12 6h16l8 8v28H12z M28 6v9h8 M18 24h12 M18 31h8" },
      service: { label: labels.kindService, dessin: "M6 9h27v20H18l-8 6v-6H6z M33 17h9v23l-7-5H24v-6 M13 17h13 M13 22h7" },
      physical: { label: labels.kindPhysical, dessin: "M12 16h24l3 25H9l3-25Z M18 17v-5a6 6 0 0 1 12 0v5" },
    },
    product.id
  );
  const avisOuVentes = product.ratingAvg !== null
    ? `★ ${product.ratingAvg} (${product.ratingCount})`
    : product.sales > 0
      ? `${product.sales} ${estSingulier(labels.lang, product.sales) ? labels.salesOne : labels.sales}`
      : null;

  return (
    <Link
      href={discovery ? `/decouvrir/${product.slug}` : `/produit/${product.slug}`}
      prefetch={false}
      data-product-card={boutique ? "shop" : single ? "single" : "grid"}
      className={boutique
        ? "group grid grid-cols-[5.5rem_minmax(0,1fr)] items-start gap-4 rounded-card border border-line bg-surface p-4 transition hover:border-accent active:scale-[0.99] sm:grid-cols-[8rem_minmax(0,1fr)]"
        : "group flex flex-col overflow-hidden rounded-card border border-line bg-surface transition active:scale-[0.97]"}
    >
      <div className={`relative aspect-square w-full overflow-hidden bg-line ${boutique ? "rounded-lg" : ""}`} data-card-media={cover ? "photo" : "empty"}>
        {cover && <CardImage src={cover} srcSet={vignettesCarte(product.coverUrl)} priority={priority} decoding={decoding} alt={titre} size={COVER_WIDTHS.card} />}
        {!cover && labels.photoMissing && (
          <div className="flex h-full min-w-0 flex-col items-center justify-center gap-2 bg-ink-soft px-2 text-center text-xs text-mist">
            {type && <svg className={boutique ? "icone size-6" : "icone size-12"} viewBox="0 0 48 48" aria-hidden="true" focusable="false">
              <path d={type.dessin} />
            </svg>}
            {!boutique && product.category && <span className="max-w-full truncate text-sm font-semibold text-cloud">{product.category}</span>}
            <span>{labels.photoMissing}</span>
          </div>
        )}
      </div>

      <div data-card-copy="" className={boutique ? "flex min-w-0 flex-col gap-2" : "flex min-w-0 flex-1 flex-col gap-1.5 p-3 sm:p-4"}>
        {boutique && type && <span className="text-xs text-mist">{type.label}</span>}
        {!boutique && (type || avisOuVentes) && (
          <div data-card-tags="" className="flex flex-wrap items-center gap-x-2 gap-y-1">
            {type && <span className="etiquette etiquette-neutre border-0 bg-ink-soft">{type.label}</span>}
            {avisOuVentes && <span className="etiquette etiquette-neutre border-0 bg-transparent px-0 text-mist">{avisOuVentes}</span>}
          </div>
        )}
        <h3 className={`line-clamp-2 break-words leading-snug text-cloud ${boutique ? "text-base font-semibold" : "text-sm font-normal"}`}>{titre}</h3>
        {(boutique || (single && distinct)) && resume && <p className="line-clamp-2 break-words text-sm leading-relaxed text-mist">{resume}</p>}
        {/* Prix en PLEIN : le seul chiffre qui décide de l'achat ne se lit
            jamais en petit gris (`components/prix.tsx`). */}
        <Prix montant={product.priceHTG} className="text-base" />
        <EtatOffre lang={labels.lang} slug={product.slug} prix={product.priceHTG} />
        {boutique && avisOuVentes && <span className="text-sm text-mist">{avisOuVentes}</span>}
        {!boutique && <span className="truncate text-sm text-mist">
          {labels.by} {product.creator}
        </span>}
        {single && labels.detail && <span data-card-detail="" className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-cloud underline underline-offset-4">
          {labels.detail}<Icone taille={16}><path d="M5 19 19 5M6 5h13v13" /></Icone>
        </span>}
        {boutique && labels.detail && <span className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-cloud">{labels.detail}<span aria-hidden="true">↗</span></span>}
      </div>
    </Link>
  );
}
