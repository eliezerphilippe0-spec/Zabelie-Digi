import { test } from "node:test";
import assert from "node:assert/strict";
import { chargerSelection, varierVendeurs } from "../lib/home-sourcing";
import { destinationsAccueil } from "../lib/home-destinations";
import { destinationActive, liensDestination } from "../lib/destination-visite";
import type { Zone } from "../lib/zones";

const offre = (id: string, creatorId: string | null) => ({ id, creatorId });
test("la sélection offre un premier tour aux autres vendeurs sans fusionner les articles", () => {
  const offres = [offre("a", "1"), offre("b", "1"), offre("c", "2"), offre("d", "1"), offre("e", "2")];
  const initial = structuredClone(offres);
  assert.deepEqual(varierVendeurs(offres, "1").map(o => o.id), ["c", "a", "e", "b", "d"]);
  assert.deepEqual(varierVendeurs(offres).map(o => o.id), ["a", "c", "b", "e", "d"]);
  assert.deepEqual(offres, initial);
  assert.deepEqual(varierVendeurs([]), []);
  assert.deepEqual(varierVendeurs([offre("a", null), offre("b", null)]).map(o => o.id), ["a", "b"]);
});

test("soixante ajouts du même vendeur ne bloquent pas les autres boutiques", async () => {
  const lot = Array.from({length: 60}, (_, i) => offre(String(i), "A"));
  const appels: string[] = [];
  const result = await chargerSelection(lot, async (id) => {
    appels.push(id);
    return [offre("b", "B"), offre("b", "B"), offre("c", "C")];
  });
  assert.deepEqual(appels, ["A"]);
  assert.equal(result.length, 60);
  assert.equal(new Set(result.map(p => p.id)).size, 60);
  assert.deepEqual(varierVendeurs(result).slice(0, 3).map(p => p.creatorId), ["A", "B", "C"]);
  assert.deepEqual(result.slice(-2).map(p => p.creatorId), ["B", "C"]);
  const fail = async () => { throw new Error("indisponible"); };
  assert.deepEqual(await chargerSelection(lot, fail), lot);
  for (const part of [[], lot.slice(0, 1), lot.slice(0, 59), [...lot.slice(1), offre("b", "B")]]) {
    assert.deepEqual(await chargerSelection(part, async () => { appels.push("non attendu"); return []; }), part);
  }
  assert.deepEqual(appels, ["A"]);
});

test("le raccourci de commune utilise ses parents actifs et le parcours proche restreint aux objets", () => {
  const z = (id:string, level: Zone["level"], parent_id: string | null): Zone => ({
    id, level, parent_id, label_fr: id, label_kr: "kr " + id, label_es: null, label_en: null, slug: id,
  });
  const zones = [z("nord","depatman",null), z("okap","komin","nord"), z("sud","depatman",null),
    z("introuvable","komin","inactif"), z("quartier","katye","okap")];
  const choices = destinationsAccueil(zones, "ht");
  assert.equal(choices.length, 2);
  assert.equal(choices[0].label, "kr nord");
  assert.equal(choices[0].communes[0].label, "kr okap");
  assert.deepEqual(choices[1].communes, []);
  assert.deepEqual(choices[0].communes, [{ id: "okap", label: "kr okap" }]);
  assert.doesNotMatch(JSON.stringify(choices), /\/catalogue/);
  const lieu = liensDestination(choices, "okap");
  assert.equal(lieu?.href, "/catalogue?zd=nord&zk=okap");
  assert.equal(lieu?.proche, "/catalogue?univers=objets&zd=nord&zk=okap");
  assert.equal(liensDestination(choices, "sud")?.proche, "/catalogue?univers=objets&zd=sud");
  assert.deepEqual(destinationsAccueil([], "fr"), []);
});

test("l’accueil ne rétablit que des liens canoniques vers des zones encore actives", () => {
  const zones = [{ id: "nord", label: "Nord", communes: [{ id: "okap", label: "Cap-Haïtien" }] }];
  assert.equal(destinationActive(zones, "/catalogue?zd=nord")?.id, "nord");
  assert.equal(destinationActive(zones, "/catalogue?zd=nord&zk=okap")?.id, "okap");
  for (const lien of ["", "/catalogue?zd=sud&zk=okap", "/catalogue?zd=nord&zk=ancien",
    "/catalogue?zd=nord&zd=sud", "https://exemple.test/catalogue?zd=nord", "/catalogue?zd=nord&q=non"]) {
    assert.equal(destinationActive(zones, lien), undefined);
  }
});
