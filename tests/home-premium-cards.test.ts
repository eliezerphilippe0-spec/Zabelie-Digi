import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { CardImage } from "../components/card-image";

/**
 * Accueil premium, Phase 4 — cartes produit, squelettes, mouvement (brief
 * §4.4, §3.3), tels que le code les COMMANDE.
 *
 * Mutations éprouvées :
 *   C1  `aspect-square` retiré du conteneur d'image                   → rouge
 *   C2  `line-clamp-2` retiré du nom                                   → rouge
 *   C3  prix : `<Prix` remplacé par `formatHTG` nu                     → rouge
 *   C4  `titreCarte(product.title, …)` → `product.title`               → rouge
 *   C5  CardImage : `useState(false)` → `useState(true)` (invisible sans JS)  → rouge
 *   C6  `loading="lazy"` retiré                                        → rouge
 *   C7  `--default-transition-duration: var(--motion-base)` retiré     → rouge
 *   C8  `rounded-card` → `rounded-2xl` sur la carte                    → rouge
 */

const CARD = readFileSync("components/product-card.tsx", "utf8");
const IMG = readFileSync("components/card-image.tsx", "utf8");
const SKEL = readFileSync("components/skeleton.tsx", "utf8");
const THEME = readFileSync("app/zabelie-theme.css", "utf8");
const CART = readFileSync("components/add-to-cart.tsx", "utf8");
function sansCommentaires(s: string): string {
  return s.replace(/\{\/\*[\s\S]*?\*\/\}|\/\*[\s\S]*?\*\//g, " ").replace(/(^|[^:"'`])\/\/[^\n]*/g, "$1 ");
}
const card = sansCommentaires(CARD);
const img = sansCommentaires(IMG);

test("C1 — l'image de la carte est un carré réservé (aspect-square) sur fond neutre", () => {
  assert.match(card, /<div className=\{`relative aspect-square w-full overflow-hidden bg-line /);
  // Et l'image remplit ce carré sans le déformer.
  assert.match(img, /className="absolute inset-0 h-full w-full object-cover transition-opacity"/);
  assert.match(img, /width=\{size\}\s+height=\{size\}/, "largeur = hauteur : le carré est réservé avant l'image");
});

test("C2 — ordre : image → nom (2 lignes) → prix → vendeur, avec les bons tokens", () => {
  const iImg = card.indexOf("aspect-square");
  const iNom = card.indexOf("line-clamp-2");
  const iPrix = card.indexOf("<Prix montant={product.priceHTG}");
  const iVendeur = card.indexOf("{labels.by} {product.creator}");
  assert.ok(iImg > 0 && iImg < iNom && iNom < iPrix && iPrix < iVendeur, "ordre attendu : image, nom, prix, vendeur");
  assert.match(card, /<h3 className=\{`line-clamp-2 break-words leading-snug text-cloud \$\{boutique \? "text-base font-semibold" : "text-sm font-normal"\}`\}>\{titre\}<\/h3>/);
  assert.match(card, /<Prix montant=\{product\.priceHTG\} className="text-base" \/>/);
  assert.match(card, /<span className="truncate text-sm text-mist">/);
});

test("C3 — le prix est Manrope 700 par `.numeric`, orange AA, jamais en dégradé", () => {
  const G = readFileSync("app/globals.css", "utf8");
  assert.match(G, /button,\s*\.numeric,\s*\.metric \{\s*font-family: var\(--font-heading\);\s*font-weight: 700;/);
  assert.doesNotMatch(card, /text-gradient/);
});

test("C4 — le titre passe par titreCarte : aucune URL brute, un repli traduit", () => {
  assert.match(card, /const titre = titreCarte\(product\.title, labels\.titleFallback \?\? "Produit", undefined, product\.slug\);/);
  assert.match(card, /alt=\{titre\}/);
  const i18n = readFileSync("lib/i18n.ts", "utf8");
  assert.equal((i18n.match(/^\s*"card\.title\.fallback": /gm) ?? []).length, 4);
  assert.match(readFileSync("app/page.tsx", "utf8"), /titleFallback: t\(lang, "card\.title\.fallback"\)/);
});

test("C5 — fondu à l'arrivée : VISIBLE par défaut, masquée seulement si pas encore chargée au montage, révélée par onLoad", () => {
  // La liaison qui compte : l'état initial est `false` (visible), le montage
  // ne masque que `!img.complete`, et onLoad remet visible. Une version qui
  // partirait de `true`/opacity 0 laisserait les images invisibles avant
  // l'hydratation, et pour toujours si elles arrivent avant React.
  assert.match(img, /const \[masquee, setMasquee\] = useState\(false\);/);
  assert.match(img, /if \(img && !img\.complete\) setMasquee\(true\);/);
  assert.match(img, /onLoad=\{\(\) => setMasquee\(false\)\}/);
  assert.match(img, /if \(priority\) return;\s*if \(img && !img\.complete\) setMasquee\(true\);/);
  assert.match(img, /style=\{\{ opacity: !priority && masquee \? 0 : 1, transitionDuration: priority \? "0ms" : "var\(--motion-base\)" \}\}/);
});

test("C6 — la première image est prioritaire, les autres sont différées et décodées hors du fil principal", () => {
  assert.match(img, /loading=\{priority \? "eager" : "lazy"\}/);
  assert.match(img, /fetchPriority=\{priority \? "high" : "auto"\}/);
});

test("seule une vignette prioritaire explicitement demandée peut se décoder avec le premier écran", () => {
  const variante = "/vignette.webp 384w";
  const rendu = (priority: boolean, srcSet?: string, decoding?: "sync") =>
    renderToStaticMarkup(createElement(CardImage, { priority, srcSet, decoding,
      alt: "Couverture", src: "/original.webp", size: 640 }));
  assert.match(rendu(true, variante, "sync"), /<img [^>]*decoding="sync"/);
  assert.match(rendu(true, variante), /<img [^>]*decoding="async"/);
  assert.match(rendu(false, variante, "sync"), /<img [^>]*decoding="async"/);
  assert.match(rendu(true, undefined, "sync"), /<img [^>]*decoding="async"/);
});

test("C7 — mouvement : transitions par défaut sur les tokens, tap à 0,97, squelette pulsé", () => {
  assert.match(THEME, /--default-transition-duration: var\(--motion-base\);/);
  assert.match(THEME, /--default-transition-timing-function: var\(--ease\);/);
  assert.match(card, /: "group flex flex-col overflow-hidden rounded-card border border-line bg-surface transition active:scale-\[0\.97\]"/);
  assert.match(SKEL, /animate-pulse motion-reduce:animate-none/);
  assert.match(SKEL, /<SkeletonBlock className="aspect-square w-full rounded-none" \/>/);
  // La coche du panier arrive par la révélation du thème (--motion-slow).
  assert.match(sansCommentaires(CART), /className="reveal-mark inline-flex items-center gap-1\.5/);
});

test("C8 — rayon des cartes : `rounded-card` (12 px), un cran de l'échelle, pas un arbitraire", () => {
  assert.match(THEME, /--radius-card: 0\.75rem;/);
  assert.match(card, /rounded-card border border-line bg-surface/);
  assert.match(SKEL, /rounded-card border border-line bg-surface/);
  assert.doesNotMatch(card, /rounded-\[/);
});

test("C9 — accueil et catalogue gardent leurs grilles ; la boutique choisit ses cartes lisibles", () => {
  for (const f of ["app/page.tsx", "app/catalogue/page.tsx", "components/skeleton.tsx"]) {
    assert.match(readFileSync(f, "utf8"), /grid grid-cols-2 gap-3 sm:grid-cols-[346]/, `${f} n'a pas la grille à deux colonnes`);
  }
});
