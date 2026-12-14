import test from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { LANGS, t } from "@/lib/i18n";
import { KIND_FILE, KIND_PHYSICAL, KIND_SERVICE } from "@/lib/product-kind";
import { bilanAvis, signauxBoutique, type OffrePublique, type SourcesBoutique } from "@/lib/reputation-boutique";
import { AvisRecents, ReputationBoutique } from "@/components/reputation-boutique";
import { reputationLibelles } from "@/lib/reputation-libelles";
import type { ReviewView } from "@/lib/reviews";
import type { ProductCommitment } from "@/lib/product-commitments";
import { SLUG_ESSAI } from "@/lib/offre-essai";
import { marketplaceCopy } from "@/lib/marketplace-copy";

const date = "2026-11-28T11:00:00Z";
const maintenant = Date.parse("2026-11-29T11:00:00Z");
const avis = (id: string, rating: number, reponse = false): ReviewView => ({
  id, rating, comment: "COMMENTAIRE", buyerName: "NOM", createdAt: date,
  reponse: reponse ? { texte: "REPONSE", le: date } : null,
});
const offre = (id: string): OffrePublique => ({
  id, slug: "test-" + id, title: "Atelier " + id, creatorId: "boutique", kind: KIND_PHYSICAL, ratingCount: 21,
});
const declaration = (id: string, le: string): ProductCommitment => ({
  product_id: id, pickup: "LIEU", zones: "QUARTIER", delivery_days: 2, fees: "quote",
  next_available: null, availability_confirmed_at: le,
});
const sources: SourcesBoutique = {
  avis: async id => [avis(id + "1", 5, true), avis(id + "2", 5), avis(id + "3", 2)],
  engagements: async ids => new Map(ids.map(id => [id, declaration(id, date)])),
  delai: async () => ({ nb: 9, medianeHeures: 24, seuil: 5 }),
};

test("une réponse publique est comptée une fois, les avis incohérents ne gonflent pas la répartition", () => {
  const bilan = bilanAvis([avis("1", 5, true), avis("1", 5, true), avis("2", 2), avis("3", 6),
    avis("4", 0), avis("5", 1.5), avis("", 3), { ...avis("6", 2), reponse: { texte: " ", le: date } }]);
  assert.deepEqual(bilan, { total: 3, reponses: 1, notes: [0, 2, 0, 0, 1] });
  assert.equal(renderToStaticMarkup(createElement(AvisRecents, { bilan: bilanAvis([]), lang: "fr" })), "");
  const peu = renderToStaticMarkup(createElement(AvisRecents, { bilan: bilanAvis([avis("1", 5)]), lang: "fr" }));
  assert.doesNotMatch(peu, /<progress|5\/5/);
});

test("les lectures sont bornées aux seules offres publiées de la boutique, avec un détail sans données personnelles", async () => {
  const lus: string[] = [];
  const produits = Array.from({ length: 50 }, (_, i) => offre(String(i)));
  const signaux = await signauxBoutique("boutique", [
    { ...offre("autre"), creatorId: "autre" }, produits[0], ...produits,
  ], {
    avis: async id => { lus.push(id); return sources.avis(id); },
    engagements: async ids => { assert.equal(ids.length, 6); return sources.engagements(ids); },
    delai: async id => { assert.equal(id, "boutique"); return sources.delai(id); },
  }, maintenant);
  assert.deepEqual(lus, ["0", "1", "2"]);
  assert.equal(signaux.bilan.total, 9);
  assert.equal(signaux.bilan.reponses, 3);
  assert.equal(signaux.disponibilites.length, 3);
  assert.doesNotMatch(JSON.stringify(signaux), /NOM|COMMENTAIRE|REPONSE|QUARTIER|LIEU/);
  for (const lang of LANGS) {
    const html = renderToStaticMarkup(createElement(ReputationBoutique, { signaux, lang }));
    assert.match(html, /href="\/produit\/test-0#avis-produit"/);
    assert.equal(html.match(/<progress/g)?.length, 5);
    assert.ok(html.includes(t(lang, "product.measured.delay", { n: "9", delay: t(lang, "zr.unit.hours", { n: "24" }) }).slice(0, 12)));
    assert.ok(html.includes(reputationLibelles[lang].reponses));
  }
});

test("limites de la preuve : sous le seuil de remise, erreurs de lecture et disponibilités périmées", async () => {
  const signaux = await signauxBoutique("boutique", [offre("a"), offre("b"), offre("c")], {
    avis: async () => { throw new Error("indisponible"); },
    engagements: async () => new Map([
      ["a", declaration("a", "2026-10-01T11:00:00Z")],
      ["b", declaration("b", "2027-01-01T11:00:00Z")],
      ["c", declaration("autre", date)],
    ]),
    delai: async () => ({ nb: 2, medianeHeures: 24, seuil: 5 }),
  }, maintenant);
  assert.deepEqual(signaux.disponibilites, []);
  assert.equal(signaux.bilan.total, 0);
  const html = renderToStaticMarkup(createElement(ReputationBoutique, { signaux, lang: "fr" }));
  assert.doesNotMatch(html, /Délai constaté|<progress|Atelier|0\/0|aucun avis/i);
});

test("les essais et les créneaux passés sont exclus des engagements publics, le délai nul reste le jour même", async () => {
  const signaux = await signauxBoutique("boutique", [
    { ...offre("essai"), slug: SLUG_ESSAI }, offre("retard"), offre("jour"),
  ], {
    ...sources,
    engagements: async ids => {
      assert.deepEqual(ids, ["retard", "jour"]);
      return new Map<string, ProductCommitment>([
        ["retard", { ...declaration("retard", date), next_available: "2026-11-28" }],
        ["jour", { ...declaration("jour", date), delivery_days: 0, fees: "included" }],
      ]);
    },
  }, maintenant);
  assert.deepEqual(signaux.disponibilites, [{ slug: "test-jour", title: "Atelier jour", le: date, jours: 0, inclus: true }]);
  for (const lang of LANGS) {
    const html = renderToStaticMarkup(createElement(ReputationBoutique, { signaux, lang }));
    assert.ok(html.includes(t(lang, "product.delivery.sameday")));
    assert.ok(html.includes(marketplaceCopy(lang).included));
    assert.doesNotMatch(html, /LIEU|QUARTIER/);
  }
});

test("les fichiers n'héritent pas de remise physique, les prestations n'héritent pas d'un délai de colis", async () => {
  const demandes: string[] = [];
  const donnees: SourcesBoutique = {
    avis: async id => { demandes.push("avis-" + id); return []; },
    engagements: async ids => { demandes.push(...ids); return sources.engagements(ids); },
    delai: async () => { demandes.push("délai"); return null; },
  };
  const signaux = await signauxBoutique("boutique", [
    { ...offre("a"), kind: KIND_FILE, ratingCount: 0 }, { ...offre("b"), kind: KIND_SERVICE, ratingCount: 0 },
  ], donnees, maintenant);
  assert.deepEqual(demandes, ["b"]);
  assert.equal(signaux.disponibilites[0].slug, "test-b");
});
