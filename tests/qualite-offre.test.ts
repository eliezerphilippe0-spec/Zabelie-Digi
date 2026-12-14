import test from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { LANGS } from "../lib/i18n";
import { KIND_FILE, KIND_PHYSICAL, KIND_SERVICE } from "../lib/product-kind";
import { pointsAVerifier, revisionOffre, qualiteOffre } from "../lib/qualite-offre";
import { ConseilsOffre } from "../components/conseils-offre";

const produit = {
  kind: KIND_PHYSICAL, title: "Lampe", description: "Lampe de bureau", priceHTG: "1200",
  quantity: "5", variants: null, etat: "neuf", photo: true,
} as const;

test("les conseils suivent les variantes réellement saisies et les contrôles propres à chaque offre", () => {
  assert.deepEqual(pointsAVerifier(produit), ["remise"]);
  assert.deepEqual(pointsAVerifier({ ...produit, photo: false, etat: "", description: "lampe",
    variants: [{ label: "bleu", priceHTG: "", quantity: "0" }] }),
  ["description", "photo", "etat", "stock", "remise"]);
  assert.deepEqual(pointsAVerifier({ ...produit, priceHTG: "", quantity: "",
    variants: [{ label: "bleu", priceHTG: "210", quantity: "2" }] }), ["remise"]);
  const service = { kind: KIND_SERVICE, title: "Séance", description: "Coaching individuel",
    priceHTG: "0", serviceIncludes: "Programme", deliveryDays: "0" } as const;
  assert.deepEqual(pointsAVerifier(service), ["prestation"]);
  assert.deepEqual(pointsAVerifier({ ...service, serviceIncludes: "", deliveryDays: "" }), ["contenu", "delai", "prestation"]);
  assert.deepEqual(pointsAVerifier({ ...service, kind: KIND_FILE }), ["numerique"]);
});

test("les conseils traduits ne créent aucun nouveau contrôle obligatoire", () => {
  for (const lang of LANGS) {
    const texte = qualiteOffre[lang];
    for (const ligne of Object.values(texte)) assert.ok(ligne.trim());
    const html = renderToStaticMarkup(createElement(ConseilsOffre, { lang, offre: produit }));
    assert.ok(html.includes(texte.titre));
    assert.doesNotMatch(html, /<input|<button|required/);
  }
});

test("révision à sept jours et date du créneau appréciée en Haïti", () => {
  const le = "2026-12-01T19:00:00Z";
  const now = Date.parse("2026-12-02T02:00:00Z");
  assert.equal(revisionOffre(null, "", now), null);
  assert.equal(revisionOffre(le, "2026-12-01", now), Date.parse(le) + 7 * 86400_000);
  assert.equal(revisionOffre(le, "2026-11-30", now), null);
  assert.equal(revisionOffre(le, "", now + 7 * 86400_000), null);
});
