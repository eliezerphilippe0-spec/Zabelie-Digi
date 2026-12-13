import assert from "node:assert/strict";
import { test } from "node:test";
import { choisirOffre, libellesComparaison, offresChoisies, type OffreComparable } from "../lib/comparaison-catalogue";

function offre(id: string, prix: number): OffreComparable {
  return {
    id, href: "/produit/" + id, titre: "Tasse", vendeur: "Maison", prix, type: null, description: "",
    note: null, avis: 0, delai: null, inclus: [], approchante: false,
  };
}

test("deux offres homonymes du même vendeur gardent leur lien, leur prix et l’ordre de sélection", () => {
  const catalogue = [offre("a", 300), { ...offre("b", 450), approchante: true }];
  const ids = choisirOffre(choisirOffre([], "b"), "a");
  assert.deepEqual(offresChoisies(catalogue, ids), [catalogue[1], catalogue[0]]);
  assert.deepEqual(choisirOffre(ids, "b"), ["a"]);
  assert.deepEqual(ids, ["b", "a"]);
});

test("la quatrième offre reste hors du tableau jusqu’à ce qu’une place se libère", () => {
  const ids = ["a", "b", "c"];
  assert.deepEqual(choisirOffre(ids, "d"), ["a", "b", "c"]);
  assert.deepEqual(choisirOffre(choisirOffre(ids, "b"), "d"), ["a", "c", "d"]);
});

test("seules les offres encore affichées et leurs valeurs courantes sont retenues", () => {
  const ids = ["a", "b"];
  const visibles = [offre("b", 0), offre("c", 900)];
  assert.deepEqual(offresChoisies(visibles, ids), [visibles[0]]);
  assert.deepEqual(offresChoisies([], ids), []);
});

test("les quatre langues couvrent les mêmes libellés non vides", () => {
  const attendus = Object.keys(libellesComparaison("fr")).sort();
  for (const langue of ["fr", "ht", "en", "es"] as const) {
    const libelles = libellesComparaison(langue);
    assert.deepEqual(Object.keys(libelles).sort(), attendus);
    assert.ok(Object.values(libelles).every((libelle) => libelle.trim().length > 0));
  }
});
