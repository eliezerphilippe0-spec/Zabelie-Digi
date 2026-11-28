import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { SEUIL_RUBRIQUES, rangeeRubriquesVisible } from "../lib/home-sections";

/**
 * ÉLÉMENTS ISOLÉS DE L'ACCUEIL — mesurés sur zabelie.com le 2026-11-28.
 *
 * (a) « Pour acheter » (`home.how.buy` → `/aide#comment`) a été posé sous les
 *     trois étapes quand elles étaient visibles (7105d45) ; e280a4f les a
 *     repliées dans un `<details>` et le lien est resté dehors, seul sous
 *     « Voir les trois étapes + ». Il suit maintenant les étapes, DANS le repli.
 * (b) « Explorer les offres » s'affichait dès une rubrique : une pastille unique,
 *     qui menait au même contenu que « Tout voir ». Elle attend désormais
 *     `SEUIL_RUBRIQUES` (2).
 *
 * Mutations passées à la main (chacune rougit ce fichier) :
 *   E1  `SEUIL_RUBRIQUES = 2` → `1`                                       → rouge
 *   E2  `rangeeRubriquesVisible(categories.length)` → `categories.length > 0` → rouge
 *   E3  lien `/aide#comment` replacé après `</details>`                  → rouge
 */

const sans = (src: string) => src.replace(/\{\/\*[\s\S]*?\*\/\}/g, "").replace(/\/\*[\s\S]*?\*\//g, "");
const page = sans(readFileSync("app/page.tsx", "utf8"));

test("E1 — une rubrique : pas de rangée ; deux : la rangée s'affiche", () => {
  assert.equal(SEUIL_RUBRIQUES, 2);
  assert.equal(rangeeRubriquesVisible(0), false, "aucune rubrique, aucune rangée");
  assert.equal(rangeeRubriquesVisible(1), false, "une pastille seule doublonne « Tout voir »");
  assert.equal(rangeeRubriquesVisible(2), true, "deux rubriques : un vrai choix");
  assert.equal(rangeeRubriquesVisible(6), true);
});

test("E2 — la rangée « Explorer les offres » est commandée par le seuil, sur les rubriques DISTINCTES", () => {
  // Liaison : `categories` est la liste des rubriques distinctes des offres chargées.
  assert.match(page, /const categories = \[\.\.\.new Set\(products\.map\(\(p\) => p\.category\)\.filter\(Boolean\)\)\]/);
  // Condition qui commande, collée à la rangée qu'elle garde.
  assert.match(page, /\{rangeeRubriquesVisible\(categories\.length\) && \(\s*<nav className="home-discovery-nav[^"]*" aria-label=\{t\(lang, "home\.explore"\)\}>/);
  assert.doesNotMatch(page, /categories\.length > 0 &&/, "la rangée s'affiche de nouveau dès une rubrique");
});

test("E3 — « Pour acheter » est DANS le repli des trois étapes, après elles, et plus dehors", () => {
  const i = page.indexOf('className="home-receipt');
  assert.ok(i > -1, "le bloc « Comment recevoir votre achat ? » a disparu");
  const bloc = page.slice(i, page.indexOf("</section>", i));
  const ouvre = bloc.indexOf("<details");
  const ferme = bloc.indexOf("</details>");
  assert.ok(ouvre > -1 && ferme > ouvre, "le repli des étapes a disparu");
  const replie = bloc.slice(ouvre, ferme);
  const dehors = bloc.slice(0, ouvre) + bloc.slice(ferme);
  assert.match(replie, /<\/ol>\s*<Link href="\/aide#comment"[^>]*>\{t\(lang, "home\.how\.buy"\)\}<\/Link>\s*$/, "le lien doit suivre les trois étapes, dans le repli");
  assert.doesNotMatch(dehors, /\/aide#comment|home\.how\.buy/, "le lien est revenu hors du repli, seul sous le dépliant");
});
