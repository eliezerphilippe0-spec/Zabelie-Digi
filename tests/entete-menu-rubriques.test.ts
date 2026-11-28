import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { rayonsDuMenu, SEUIL_RAYONS_MENU, type RayonMenu } from "../lib/taxonomy";

/**
 * EN-TÊTE, menu des rubriques et sélecteur de langue — décisions porteur du
 * 2026-11-28, mesurées sur zabelie.com à 1 024 px :
 *   M1  un rayon de la base n'entre au menu qu'à partir de DEUX rayons non vides
 *       (« Digital », « Services » ET « Digital & services » côte à côte) ;
 *   M2  un seul habillage, texte simple, sur toutes les pages (il était une
 *       exception de `.editorial-page`, les autres pages gardaient des pastilles) ;
 *   M3  un fondu CSS signale qu'il reste des liens à faire défiler ;
 *   M4  « HT » pour le kreyòl, pas « KR » (code ISO de la Corée).
 *
 * Mutations éprouvées (chacune rend ce fichier rouge) :
 *   M1  `>= SEUIL_RAYONS_MENU` → `>= 1` ; `SEUIL_RAYONS_MENU = 2` → `= 1`
 *   M2  règle `.editorial-page > header nav.header-fold a` remise ;
 *       `rounded-full` remis dans le style ; trait actif `border-brand`
 *   M3  `menu-rubriques` retiré de la `nav` ; bloc `@supports` retiré
 *   M4  `ht: "HT"` → `ht: "KR"`
 */

const RACINE = join(import.meta.dirname, "..");
const lire = (p: string) => readFileSync(join(RACINE, p), "utf8");
const sansCommentaires = (s: string) =>
  s.replace(/\{\/\*[\s\S]*?\*\/\}|\/\*[\s\S]*?\*\//g, " ").replace(/(^|[^:"'`])\/\/[^\n]*/g, "$1 ");

const rayon = (label: string, vide: boolean): RayonMenu => ({ label, slug: label, href: `/catalogue?cat=${label}`, vide, enfants: [] });

test("M1 — seuil nommé : 2 rayons non vides au moins pour qu'un rayon entre au menu", () => {
  assert.equal(SEUIL_RAYONS_MENU, 2);
  // Cas négatif connu : l'état mesuré de la production, un rayon peuplé parmi des vides.
  assert.deepEqual(rayonsDuMenu([rayon("Mode", true), rayon("Digital & services", false), rayon("Auto", true)]), []);
  assert.deepEqual(rayonsDuMenu([]), []);
  assert.deepEqual(rayonsDuMenu([rayon("Auto", true)]), []);
  // Cas positif connu : deux rayons peuplés, tous deux montrés, dans l'ordre, sans les vides.
  const deux = rayonsDuMenu([rayon("Mode", false), rayon("Auto", true), rayon("Digital & services", false)]);
  assert.deepEqual(deux.map((r) => r.label), ["Mode", "Digital & services"]);
});

test("M1 — le composant passe par `rayonsDuMenu`, et la mention des rayons à venir garde sa règle", () => {
  const chips = sansCommentaires(lire("components/category-chips.tsx"));
  assert.match(chips, /const pleins = rayonsDuMenu\(rayons\);/);
  assert.match(chips, /\{pleins\.map\(\(r\) => \(/);
  assert.match(chips, /const desVides = rayons\.some\(\(r\) => r\.vide\);/);
  const taxo = sansCommentaires(lire("lib/taxonomy.ts"));
  assert.match(taxo, /return pleins\.length >= SEUIL_RAYONS_MENU \? pleins : \[\];/);
});

/** Toutes les feuilles de `app/`, pour qu'une exception ne revienne pas ailleurs. */
function feuilles(dir: string, acc: string[] = []): string[] {
  for (const e of readdirSync(join(RACINE, dir))) {
    const rel = `${dir}/${e}`;
    if (statSync(join(RACINE, rel)).isDirectory()) feuilles(rel, acc);
    else if (e.endsWith(".css")) acc.push(rel);
  }
  return acc;
}

test("M2 — un seul habillage : le style du composant, sans exception de page", () => {
  const css = feuilles("app");
  assert.ok(css.includes("app/editorial-marketplace.css"), "liste des feuilles incomplète");
  // Aucune feuille ne restyle les liens du menu selon la page qui le porte.
  const exceptions = css.filter((f) => /nav\.header-fold\s+a\b/.test(sansCommentaires(lire(f))));
  assert.deepEqual(exceptions, [], "une feuille restyle les liens du menu des rubriques : un second habillage est revenu");

  const chips = sansCommentaires(lire("components/category-chips.tsx"));
  const style = chips.match(/const style = \(href: string\) => `([^`]*)`;/);
  assert.ok(style, "fonction de style introuvable");
  // Texte simple : ni pastille ni bordure tout autour, un trait sous le lien.
  assert.doesNotMatch(style[1], /rounded-full|(?<![\w-])border(?![\w-])|bg-on-chrome/);
  assert.match(style[1], /\bmin-h-11\b[^`]*\bborder-b-2\b/);
  // L'état actif : trait couleur du texte et graisse, jamais orange (DESIGN-SYSTEM).
  assert.match(style[1], /activeHref === href \? "border-on-chrome font-semibold" : "border-transparent font-medium hover:border-on-chrome\/60"/);
  assert.doesNotMatch(style[1], /brand|accent/);
});

test("M3 — fondu du bord droit en CSS seul, effacé au clavier", () => {
  const chips = sansCommentaires(lire("components/category-chips.tsx"));
  assert.match(chips, /<nav aria-label=\{labels\.nav\} className="header-fold menu-rubriques [^"]*overflow-x-auto/);
  const css = sansCommentaires(lire("app/marketplace-header.css"));
  assert.match(css, /\.menu-rubriques \{\s*--menu-fondu: --spacing\(3\);\s*mask-image: linear-gradient\(to left, transparent, var\(--color-chrome\) var\(--menu-fondu\)\);/);
  assert.match(css, /@supports \(animation-timeline: scroll\(\)\) \{\s*\.menu-rubriques \{\s*--menu-fondu: 0px;\s*animation: menu-fondu linear both;\s*animation-timeline: scroll\(self inline\);/);
  assert.match(css, /@property --menu-fondu \{[^}]*syntax: "<length>";/);
  assert.match(css, /\.menu-rubriques:has\(:focus-visible\) \{ mask-image: none; \}/);
});

test("M4 — le kreyòl s'abrège « HT », et aucun « KR » ne reste dans l'interface", () => {
  const lt = sansCommentaires(lire("components/lang-toggle.tsx"));
  assert.match(lt, /const ABBR: Record<Lang, string> = \{ fr: "FR", ht: "HT", en: "EN", es: "ES" \};/);
  const sources: string[] = [];
  const parcourir = (dir: string) => {
    for (const e of readdirSync(join(RACINE, dir))) {
      const rel = `${dir}/${e}`;
      if (statSync(join(RACINE, rel)).isDirectory()) parcourir(rel);
      else if (/\.(tsx?|mjs)$/.test(e)) sources.push(rel);
    }
  };
  ["app", "components", "lib"].forEach(parcourir);
  assert.ok(sources.length > 300, `${sources.length} fichiers lus`);
  const fautes = sources.filter((f) => /["'`]KR["'`,\s]/.test(sansCommentaires(lire(f))));
  assert.deepEqual(fautes, [], "« KR » affiché pour le kreyòl");
});
