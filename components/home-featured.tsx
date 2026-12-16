import Link from "next/link";
import { CardImage } from "@/components/card-image";
import { coverUrlAt, COVER_WIDTHS } from "@/lib/product-image";
import { vignettesCarte } from "@/lib/photo-carte";
import { EtatOffre } from "@/components/etat-offre";
import type { Lang } from "@/lib/i18n";
import { titreCarte } from "@/lib/home-sections";
import type { ProductView } from "@/lib/products";
import { Prix } from "@/components/prix";

/** Une offre publiée, sans recommandation personnalisée ni preuve inventée. */
export function HomeFeatured({ lang, product, label, cta, missing, fallback, discovery = false }: {
  lang: Lang;
  discovery?: boolean; product: ProductView; label: string; cta: string; missing: string; fallback: string;
}) {
  const cover = coverUrlAt(product.coverUrl, COVER_WIDTHS.card);
  const title = titreCarte(product.title, fallback, undefined, product.slug);
  return (
    <Link href={`${discovery ? "/decouvrir" : "/produit"}/${product.slug}`} prefetch={false} className="home-featured">
      <div className="home-featured-media">
        {cover ? <CardImage src={cover} priority decoding="sync" srcSet={vignettesCarte(product.coverUrl)} alt={title} size={COVER_WIDTHS.card} /> : (
          <div className="home-photo-empty">
            <svg className="icone" viewBox="0 0 48 48" aria-hidden="true" focusable="false"><path d="M12 16h24l3 25H9l3-25Z" /><path d="M18 17v-5a6 6 0 0 1 12 0v5" /></svg>
            <span>{missing}</span>
          </div>
        )}
      </div>
      <div className="home-featured-copy">
        <span className="home-eyebrow">{label}</span>
        <span className="home-featured-title">{title}</span>
        <span className="home-featured-seller">{product.creator}</span>
        <div className="home-featured-bottom"><Prix montant={product.priceHTG} /><span aria-label={cta} className="home-arrow">↗</span></div>
        <EtatOffre lang={lang} slug={product.slug} prix={product.priceHTG} />
      </div>
    </Link>
  );
}
