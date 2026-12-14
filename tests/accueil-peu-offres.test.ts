import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { SEUIL_RANGEE, catalogueDemarre, titreSelection } from "../lib/home-sections";
import { KIND_FILE, KIND_PHYSICAL, KIND_SERVICE, type ProductKind } from "../lib/product-kind";
import { LANGS, t, type I18nKey } from "../lib/i18n";

/**
 * ACCUEIL À PEU D'OFFRES — mesuré sur zabelie.com le 2026-11-28 : une seule
 * offre publique, un service, affichée sous « Produits / Choisissez votre
 * prochain coup de cœur. » alors que sa carte dit « Service ».
 *
 * Deux règles, chacune avec un cas connu-positif ET un cas connu-négatif :
 *   1. le titre de la sélection suit son contenu (jamais « Produits » sans
 *      produit) ;
 *   2. de 1 à SEUIL_RANGEE - 1 offres, la rangée dit que le catalogue démarre
 *      et renvoie vers /vendre ; à 0, l'état vide existant reste seul.
 *
 * Mutations passées à la main (chacune rougit ce fichier) :
 *   M1  `services === items.length` → `false` (titre services perdu)
 *   M2  `nombre < SEUIL_RANGEE` → `nombre <= SEUIL_RANGEE`
 *   M3  `nombre > 0 &&` retiré (l'état de démarrage déborderait sur le vide)
 *   M4  page : `subtitle={t(lang, demarre ? …` → `subtitle={t(lang, false ? …`
 */
const page = readFileSync("app/page.tsx", "utf8");
const offre = (kind: ProductKind) => (id: string) => ({ id, kind });
const service = offre(KIND_SERVICE);
const fichier = offre(KIND_FILE);
const objet = offre(KIND_PHYSICAL);

test("une sélection de services seuls ne s'annonce pas « Produits »", () => {
  assert.equal(titreSelection([service("a")]), "home.selection.services");
  assert.equal(titreSelection([service("a"), service("b")]), "home.selection.services");
  for (const lang of LANGS) {
    assert.notEqual(t(lang, titreSelection([service("a")])), t(lang, "home.products"), `${lang} : un service sous « Produits »`);
  }
});

test("une sélection sans service garde « Produits » ; un mélange devient « Offres »", () => {
  assert.equal(titreSelection([fichier("a")]), "home.products");
  assert.equal(titreSelection([objet("a"), fichier("b")]), "home.products");
  assert.equal(titreSelection([service("a"), objet("b")]), "home.selection.offers");
  // Rangée vide : jamais rendue, mais le repli reste neutre.
  assert.equal(titreSelection([]), "home.selection.offers");
});

test("de 1 à SEUIL_RANGEE - 1 offres, le catalogue démarre ; à partir du seuil, non", () => {
  assert.equal(SEUIL_RANGEE, 4);
  for (const n of [1, 2, 3]) assert.equal(catalogueDemarre(n), true, `${n} offre(s)`);
  for (const n of [SEUIL_RANGEE, SEUIL_RANGEE + 1, 12, 60]) assert.equal(catalogueDemarre(n), false, `${n} offres`);
});

test("à 0 offre, pas d'état de démarrage : l'état vide existant reste seul et inchangé", () => {
  assert.equal(catalogueDemarre(0), false);
  // L'état vide garde ses clés et sa condition (products.length === 0).
  assert.match(page, /\{products\.length === 0 && \(\s*<section className="home-catalogue-state/);
  assert.match(page, /catalogue === null \? "home\.error\.title" : "home\.empty\.title"/);
  // La sélection principale ne se rend qu'avec au moins une offre.
  assert.match(page, /\{principaux\.length > 0 && \(\s*<div className="home-premier-ecran">\s*<HomeRow primary/);
});

test("la page lie le titre au contenu de la rangée, et l'état de démarrage au nombre d'offres publiques", () => {
  // Liaison : la variable vient du helper partagé, appliqué à TOUTES les offres publiques.
  assert.match(page, /const demarre = catalogueDemarre\(products\.length\);/);
  const ligne = page.slice(page.indexOf("<HomeRow primary"), page.indexOf("/>", page.indexOf("<HomeRow primary")));
  assert.match(ligne, /title=\{t\(lang, titreSelection\(principaux\)\)\}/);
  assert.match(ligne, /subtitle=\{t\(lang, demarre \? "home\.selection\.opening" : "home\.selection\.sub"\)\}/);
  assert.match(ligne, /guide=\{demarre \? t\(lang, "home\.how\.buy"\) : undefined\}/);
  assert.match(ligne, /items=\{principaux\}/);
  // Le guide d'achat est prioritaire. La vente garde sa section dédiée.
  assert.match(page, /<Link href="\/aide#comment" [^>]*>\{guide\}<\/Link>/);
  assert.doesNotMatch(ligne, /home\.cta\.sell/);
  // Aucun seuil écrit en dur dans la page.
  assert.doesNotMatch(page, /products\.length\s*<\s*\d/);
});

test("les textes ajoutés existent dans toutes les langues, sans tiret cadratin ni chiffre", () => {
  const cles: I18nKey[] = ["home.selection.services", "home.selection.offers", "home.selection.opening"];
  for (const lang of LANGS) {
    for (const cle of cles) {
      const texte = t(lang, cle);
      assert.ok(texte && texte !== cle, `${lang} : ${cle} manquante`);
      assert.doesNotMatch(texte, /—/, `${lang} : ${cle} porte un tiret cadratin`);
      assert.doesNotMatch(texte, /\d/, `${lang} : ${cle} porte un chiffre`);
    }
    assert.doesNotMatch(t(lang, "home.selection.services"), /popul/i, `${lang} : « populaire » serait une promesse`);
  }
});
