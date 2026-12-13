import { test } from "node:test";
import assert from "node:assert/strict";
import { apercus, saison, selectionSaison, selonConsultations, suggerer } from "../lib/decouvertes";
import { conversion, tendances, type CommandeMesuree } from "../lib/indicateurs-marche";
import { complements, offresRachetables } from "../lib/apres-achat";
import type { ProductView } from "../lib/products";
import type { PublicOffer } from "../lib/product-offers";
import { LANGS } from "../lib/i18n";
import { decouverteCopy } from "../lib/decouvertes-copy";
import { KIND_PHYSICAL, KIND_SERVICE, KIND_FILE } from "../lib/product-kind";

const p: ProductView = {
  id: "1", slug: "sac", title: "Sac à dos", category: "École", priceHTG: 1200, creator: "Atelye", creatorId: "B",
  kind: KIND_PHYSICAL, sales: 0, ratingAvg: null, ratingCount: 0, accent: "", coverUrl: null, blurb: "",
  sousRayonSlug: null, deliveryDays: null, serviceIncludes: [],
};
const autre = { ...p, id: "2", slug: "crayon", title: "Crayon" };
const troisieme = { ...p, id: "3", slug: "cadeau", title: "Un cadeau", category: "Bijoux" };
const offres = [p, autre, troisieme];

test("suggestions locales, accents et mots inversés, avec chemin d’attribution", () => {
  const liste = apercus(offres, true);
  assert.equal(suggerer("dos sac", liste)[0].href, "/decouvrir/sac");
  assert.equal(suggerer("Ecol", liste).length, 2);
  assert.deepEqual(suggerer(" ", liste), []);
  assert.deepEqual(suggerer("?", liste), []);
  assert.deepEqual(suggerer("jamais", liste), []);
  assert.equal(suggerer("sac", apercus(offres, false))[0].href, "/produit/sac");
  assert.equal(suggerer("atelye", Array(6).fill(liste[0])).length, 4);
});
test("seules les références publiques influencent la sélection, sans répétition", () => {
  const liste = apercus(offres, false);
  assert.deepEqual(selonConsultations(liste, [{slug:"supprime"}]), []);
  const recentes = selonConsultations(liste, [{slug:"sac"}, {slug:"sac"}]);
  assert.deepEqual(recentes.map(x => x.p.slug), ["crayon", "cadeau"]);
  assert.equal(recentes[0].motif, "category");
  assert.deepEqual(selonConsultations(liste, liste), []);
  const anciens = Array.from({length:5}, (_, i) => ({slug: "ancien-" + i}));
  assert.deepEqual(selonConsultations(liste, [...anciens, p]), []);
  assert.deepEqual(selonConsultations(liste, [p, ...anciens, autre]).map(x => x.p.slug), ["cadeau"]);
});
test("la rentrée bascule à minuit en Haïti et ne sélectionne que les références concernées", () => {
  assert.equal(saison(new Date("2026-08-01T02:00:00Z")), "projects");
  assert.equal(saison(new Date("2026-08-01T08:00:00Z")), "school");
  assert.deepEqual(selectionSaison(offres, "school"), [p, autre]);
  assert.deepEqual(selectionSaison(offres, "gifts"), [troisieme]);
  assert.deepEqual(selectionSaison([], "projects"), []);
  for (const lang of LANGS) assert.ok(Object.values(decouverteCopy(lang)).every(v => v.trim()));
});

const fin = Date.parse("2026-12-13T15:00:00Z");
const vente = (jour: number, id: string): CommandeMesuree => ({
  product_id: "1", buyer_id: id, created_at: new Date(fin - jour * 86400000).toISOString(),
  amount_htg: 12, zabelie_payment_is_live: true, buyer: { is_test: false, suspended_at: null },
  products: { seller_id: "B", title: p.title, seller: { is_test: false, suspended_at: null } }, status: "paid",
  payments: [{status: "confirmed"}],
});
const art = new Map([["1", "B"]]);
const cinq = Array.from({length:5}, (_,i) => vente(i+1, String(i)));
const rejet = [
  vente(1, "B"), vente(-1,"futur"), { ...vente(1,"test"), buyer: {is_test: true, suspended_at: null} },
  { ...vente(1,"susp"), buyer: {is_test: false, suspended_at: "2026-10-05"} },
  { ...vente(1,"suspect"), buyer: null }, { ...vente(1, "D"), amount_htg: 0 },
  { ...vente(1, "F"), zabelie_payment_is_live: false }, { ...vente(1, "G"), products: { ...cinq[0].products!, seller_id: "C" } },
  { ...vente(1, "H"), products: { ...cinq[0].products!, seller: { is_test: true, suspended_at: null } } },
];
test("la tendance compare des acheteurs distincts et exige cinq personnes et une hausse", () => {
  assert.deepEqual(tendances([...cinq, ...rejet], art, fin), ["1"]);
  assert.deepEqual(tendances([...cinq.slice(0,4), ...rejet, cinq[2]], art, fin), []);
  assert.deepEqual(tendances([...cinq, ...cinq.map(c => vente(8,c.buyer_id))], art, fin), []);
  for (const status of ["disputed", "refunded", "pending", "cancelled"])
    assert.deepEqual(tendances([...cinq.slice(0,4), { ...cinq[4], status }], art, fin), []);
  assert.deepEqual(tendances(cinq, new Map(), fin), []);
  assert.deepEqual(tendances([...cinq.slice(0,4), {...cinq[4], payments: []}], art, fin), []);
});
test("la conversion compte toutes les tentatives réelles, et seulement les confirmations effectives au numérateur", () => {
  assert.equal(conversion(rejet, "B", fin), null);
  assert.deepEqual(conversion([{ ...cinq[0], payments: [] }, { ...cinq[1], payments: [{status:"pending"}] },
    { ...cinq[2], payments: [{status:"confirmed"}, {status:"confirmed"}] }], "B", fin),
    { commencees:3, confirmees:1, taux:33.3 });
  const ensemble = [vente(30, "a"), vente(31,"exclu"), { ...vente(1,"b"), status:"delivered" },
    ...["pending", "cancelled", "disputed", "refunded"].map(status => ({...vente(2,"c"), status}))];
  assert.deepEqual(conversion([...ensemble, ...rejet], "B", fin), { commencees:6, confirmees:2, taux:33.3 });
});
test("le réachat ne reprend ni fichier ni commande en attente, ni ancienne offre", () => {
  const service: ProductView = { ...autre, kind: KIND_SERVICE };
  const fichier: ProductView = { ...troisieme, kind: KIND_FILE };
  const achats = [p, service, fichier].map(product => ({ product, status:"paid" }));
  assert.deepEqual([...offresRachetables(achats, [p, service, fichier], "a").keys()], ["1","2"]);
  assert.equal(offresRachetables(achats, [], "a").size, 0);
  assert.equal(offresRachetables(achats, offres, "B").size, 0);
  assert.equal(offresRachetables([{product:p, status:"pending"}], offres, "a").size, 0);
  assert.equal(offresRachetables(achats, [{ ...p, priceHTG:1800 }], "a").get("1")?.priceHTG, 1800);
  const cible: PublicOffer = { id:"id", offer_kind:"cross_sell", target_product_id:"4", title:"Stylo", slug:"stylo", price_htg:90, product_kind:KIND_PHYSICAL };
  assert.deepEqual(complements(achats, [cible, {...cible, target_product_id:"1"}, {...cible, offer_kind:"upsell"}]), [cible]);
});
