import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

/**
 * Accueil premium, Phase 2 — l'en-tête compact (brief §4.1), tel que le code
 * le COMMANDE. Chaque assertion porte sur une condition ou une liaison.
 *
 * Mutations éprouvées :
 *   H1  `const pleins = rayonsDuMenu(rayons);` → `const pleins = rayons;` → rouge
 *       (le filtre et le seuil eux-mêmes : `tests/entete-menu-rubriques.test.ts`)
 *   H2  `variant="header"` retiré de la SearchBox de l'en-tête          → rouge
 *   H3  `{desVides && (` → `{false && (`                                → rouge
 *   H4  lien « Aide » retiré du menu compte                             → rouge
 *   H5  `variant === "header" ? (` → `false ? (` dans SearchBox         → rouge
 *   H6  chips : `min-h-11` retiré                                       → rouge
 */

const NAV = readFileSync("components/site-nav.tsx", "utf8");
const CHIPS = readFileSync("components/category-chips.tsx", "utf8");
const SEARCH = readFileSync("components/search-box.tsx", "utf8");
const PAGE = readFileSync("app/page.tsx", "utf8");
const MENU = readFileSync("components/account-menu.tsx", "utf8");

function sansCommentaires(s: string): string {
  return s.replace(/\{\/\*[\s\S]*?\*\/\}|\/\*[\s\S]*?\*\//g, " ").replace(/(^|[^:"'`])\/\/[^\n]*/g, "$1 ");
}

test("H1 — les chips ne montrent QUE les rayons retenus par `rayonsDuMenu` (non vides, au-delà du seuil)", () => {
  const src = sansCommentaires(CHIPS);
  assert.match(src, /const pleins = rayonsDuMenu\(rayons\);/);
  assert.match(src, /\{pleins\.map\(\(r\) => \(/);
  // Et chaque chip porte l'icône du rayon, liée au slug du rayon.
  assert.match(src, /<DepartmentIcon slug=\{r\.slug\}/);
});

test("H2 — la recherche de l'en-tête est la variante loupe, une seule, sur toute la largeur", () => {
  const src = sansCommentaires(NAV);
  const occurrences = src.match(/<SearchBox\b/g) ?? [];
  assert.equal(occurrences.length, 1, "une seule SearchBox dans l'en-tête (plus de doublon desktop/mobile)");
  assert.match(src, /<SearchBox\s+compact\s+variant="header"/);
  // Plus de rangée « Catalogue · Talents · Aide » ni de topbar hors du menu.
  assert.doesNotMatch(src, /border-t border-line pt-2 md:hidden/);
  assert.doesNotMatch(src, /bg-ink\/95 backdrop-blur/);
});

test("H3 — « bientôt » ne s'affiche plus ; une ligne discrète ne vient QUE s'il reste des rayons vides", () => {
  const src = sansCommentaires(CHIPS);
  assert.match(src, /const desVides = rayons\.some\(\(r\) => r\.vide\);/);
  assert.match(src, /\{desVides && \(\s*<li[^>]*>\{labels\.more\}<\/li>/);
  assert.doesNotMatch(src, /labels\.empty|menu\.empty/);
  // Et l'accueil n'a plus son propre bandeau de catégories.
  assert.doesNotMatch(sansCommentaires(PAGE), /aria-label="Catégories"|catalogueCategories/);
});

test("H4b — la LANGUE est une pastille de la barre, visible en permanence, et n'est PAS dupliquée dans le menu", () => {
  /* Retourné le 2026-09-05, pas exempté. La Phase 2 rangeait le sélecteur au
   * fond du menu compte pour tenir l'en-tête sous 100 px ; le compromis était
   * payé au mauvais endroit — dans un produit kreyòl-first servi en français
   * par défaut (V-18), rien à l'écran ne disait qu'on pouvait changer de
   * langue, ni dans laquelle on se trouvait.
   *
   * Ce qui COMMANDE, et que ce test tient : la pastille est rendue AVANT le
   * menu compte (donc dans la barre), et le menu ne la porte plus — deux
   * endroits pour un même réglage valent moins qu'un seul bien placé. */
  const nav = sansCommentaires(NAV);
  const iMenu = nav.indexOf("<AccountMenu");
  assert.ok(iMenu > 0, "menu compte introuvable");
  const barre = nav.slice(0, iMenu);
  const menu = nav.slice(iMenu);

  assert.match(barre, /<LangToggle current=\{lang\} compact \/>/, "la pastille manque à la barre");
  assert.doesNotMatch(menu, /<LangToggle/, "la langue est dupliquée dans le menu compte");

  // La forme : `<details>` natif — le contrôle s'ouvre sans JavaScript, donc
  // avant l'hydratation, ce qui compte sur les Android d'entrée de gamme.
  const lt = sansCommentaires(readFileSync("components/lang-toggle.tsx", "utf8"));
  assert.match(lt, /if \(compact\) \{[\s\S]{0,200}<details/);
  // Elle affiche la langue COURANTE — c'est ce qui la sépare d'un globe, qui
  // annonce la fonction sans dire où l'on est.
  assert.match(lt, /\{ABBR\[current\]\}\s*<\/summary>/);
  // Et son nom accessible CONTIENT ce texte visible (WCAG 2.5.3) : il commence
  // par la même abréviation. `aria-label={NOM[current]}` seul faisait échouer
  // axe-core 4.14 sur chaque page (label-content-name-mismatch, 2026-10-12).
  assert.match(lt, /<summary\s+aria-label=\{`\$\{ABBR\[current\]\}, \$\{NOM\[current\]\}`\}/);
  // Cible tactile de 44 px (A13), et largeur seulement : la hauteur de
  // l'en-tête ne bouge pas (A2).
  assert.match(lt, /<summary[\s\S]{0,200}min-h-11 min-w-11/);
});

test("H4 — Aide, Talents et déconnexion vivent dans le menu compte", () => {
  // ⚠️ L'index se calcule sur la MÊME chaîne que la coupe : le retrait des
  // commentaires décale les positions, et une coupe faite à l'index de
  // l'original tombait APRÈS le menu — assertion rouge sur un fichier juste.
  const nav = sansCommentaires(NAV);
  // Depuis la Phase 4 du chantier design (V-28 A19), les liens sont écrits UNE
  // fois dans `liensCompte`, puis ouverts depuis l'en-tête à partir de `md` et
  // depuis la barre inférieure en dessous : les deux places rendent ce bloc.
  const menu = nav.slice(nav.indexOf("const liensCompte = ("), nav.indexOf("return ("));
  assert.ok(menu.length > 200, "bloc des liens du compte introuvable");
  assert.match(nav, /<AccountMenu label=\{t\(lang, "nav\.account"\)\} className="hidden md:block">\{liensCompte\}<\/AccountMenu>/);
  assert.match(nav, /compte=\{<AccountMenu label=\{t\(lang, "nav\.bar\.account"\)\} variante="barre">\{liensCompte\}<\/AccountMenu>\}/);
  for (const [href, cle] of [["/aide", "nav.help"], ["/catalogue?univers=services", "universe.services"], ["/vendre", "topbar.sell"], ["/connexion", "nav.login"], ["/messages", "msg.title"]]) {
    assert.match(menu, new RegExp(`href="${href.replace(/[/#?]/g, "\\$&")}"[^>]*>\\s*\\{t\\(lang, "${cle.replace(".", "\\.")}"\\)\\}`), `${href} manque au menu compte`);
  }
  assert.doesNotMatch(menu, /<ThemeToggle/);
  // Le menu est un <details> natif : zéro JavaScript pour s'ouvrir.
  assert.match(sansCommentaires(MENU), /<details[^>]*data-header-menu[^>]*>\s*<summary/);
});

test("H5 — la variante en-tête rend un bouton loupe avec le libellé en aria-label", () => {
  const src = sansCommentaires(SEARCH);
  assert.match(src, /\{variant === "header" \? \(\s*<button\s+type="submit"\s+aria-label=\{submitLabel\}/);
  assert.match(src, /variant === "header"\s*\?\s*"border-transparent bg-surface text-cloud/);
});

test("H6 — chips, panier, compte, loupe : des cibles tactiles de 44 px sur le chrome", () => {
  assert.match(sansCommentaires(CHIPS), /min-h-11[^\n]*text-on-chrome/);
  assert.match(sansCommentaires(CHIPS), /className=\{style\(r\.href\)\}/);
  assert.match(sansCommentaires(NAV), /href="\/panier"[\s\S]{0,200}?className="[^"]*\bmin-h-11 min-w-11\b/);
  // Deux variantes depuis la Phase 4 (V-28 A19) : la cible de 44 px est celle de
  // l'EN-TÊTE, branche « sinon » de la condition ; la barre a ses 56 px en CSS
  // (`tests/parcours-phase4.test.ts`).
  assert.match(sansCommentaires(MENU), /<summary[\s\S]{0,200}?className=\{\s*barre\s*\?\s*"[^"]*"\s*:\s*"[^"]*\bmin-h-11 min-w-11\b/);
  assert.match(sansCommentaires(SEARCH), /aria-label=\{submitLabel\}[\s\S]{0,120}?className="[^"]*\bmin-h-11 min-w-11\b/);
});

test("H7 — les tokens du chrome existent, en clair ET en sombre, et le dégradé les référence", () => {
  const theme = readFileSync("app/zabelie-theme.css", "utf8");
  const coupe = theme.indexOf('[data-theme="dark"]');
  for (const part of [theme.slice(0, coupe), theme.slice(coupe)]) {
    for (const tok of ["--color-chrome:", "--color-chrome-2:", "--color-chrome-3:", "--color-on-chrome:"]) {
      assert.ok(part.includes(tok), `${tok} manque dans une des deux palettes`);
    }
  }
  assert.match(theme, /--brand-gradient: linear-gradient\(\s*135deg,\s*var\(--color-chrome-2\),\s*var\(--color-chrome-3\),\s*var\(--color-chrome\)\s*\)/);
  // Et la porte de contraste mesure on-chrome sur les trois arrêts.
  const script = readFileSync("scripts/zabelie-contrast.mjs", "utf8");
  assert.match(script, /for \(const arret of \["chrome", "chrome-2", "chrome-3"\]\)/);
});
