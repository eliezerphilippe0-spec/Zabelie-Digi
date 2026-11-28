import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { ProductCommitmentDetails } from "../components/product-commitment-details";
import { marketplaceCopy } from "../lib/marketplace-copy";
import { deliveryNoticeKey, KIND_FILE, KIND_PHYSICAL, KIND_SERVICE } from "../lib/product-kind";
import { DICT, LANGS, t } from "../lib/i18n";
import type { ProductCommitment } from "../lib/product-commitments";

/**
 * LA FICHE D'UN SERVICE NE SE CONTREDIT PLUS SUR LE DÉLAI.
 *
 * Mesuré sur zabelie.com (fiche d'un service, vue sans compte), la même page
 * affichait : un badge « Livré le jour même », un bloc « Livraison et
 * disponibilité » qui disait « Informations de remise non renseignées », puis
 * « Disponible dès que le paiement est confirmé. », un lien « Confirmer … avec
 * le vendeur » qui menait à « Connectez-vous pour écrire au vendeur », et la
 * réassurance « confirmé serveur-à-serveur ».
 *
 * Cause : deux sources non reliées (`products.delivery_days` pour le badge,
 * `zabelie_product_commitments` pour le bloc). Le repli est en LECTURE seule :
 * le bloc reprend le délai de la fiche, il ne fusionne aucune table.
 */

const fr = marketplaceCopy("fr");
const rendre = (props: Partial<React.ComponentProps<typeof ProductCommitmentDetails>>) =>
  renderToStaticMarkup(React.createElement(ProductCommitmentDetails, { labels: fr, locale: "fr", ...props }));

const engagement: ProductCommitment = {
  product_id: "p1", zones: "Delmas", pickup: "", delivery_days: 4,
  fees: "quote", next_available: null, availability_confirmed_at: null,
};

test("service avec délai, sans engagement : le délai de la fiche est repris, pas « non renseignées »", () => {
  const html = rendre({ listedDelay: "Livré le jour même" });
  assert.match(html, /<dt[^>]*>Délai annoncé<\/dt><dd>Livré le jour même<\/dd>/);
  assert.ok(!html.includes(fr.missing), "le bloc dit encore « Informations de remise non renseignées »");
  // Le reste n'est pas inventé : lieu, frais et disponibilité restent dits non renseignés.
  assert.ok(html.includes(fr.missingRest));
  assert.ok(html.includes(fr.unknown));
});

test("ni engagement ni délai : le message actuel reste", () => {
  for (const html of [rendre({}), rendre({ listedDelay: null })]) {
    assert.ok(html.includes(fr.missing));
    assert.ok(!html.includes(fr.listedDelay));
    assert.ok(!html.includes(fr.missingRest));
  }
});

test("un engagement saisi prime sur le délai de la fiche", () => {
  const html = rendre({ value: engagement, listedDelay: "Livré le jour même" });
  assert.match(html, /<dt[^>]*>Délai annoncé en jours<\/dt><dd>4<\/dd>/);
  assert.ok(!html.includes("Livré le jour même"), "le repli s'affiche alors qu'un engagement existe");
  assert.ok(!html.includes(fr.missing) && !html.includes(fr.missingRest));
});

test("les deux nouveaux libellés existent et diffèrent dans les quatre langues", () => {
  for (const lang of LANGS) {
    const c = marketplaceCopy(lang);
    assert.ok(c.listedDelay.trim() && c.missingRest.trim(), lang);
    assert.notEqual(c.missingRest, c.missing, lang);
  }
});

test("la page relie le repli au délai du badge, avec une seule formulation", () => {
  const src = readFileSync("app/produit/[slug]/page.tsx", "utf8");
  // La source du repli : le délai d'un SERVICE, 0 compris.
  assert.match(src, /const delaiFiche = isService\(product\.kind, product\.id\) && product\.deliveryDays != null\s*\?/);
  // Le badge et le bloc lisent la même variable.
  assert.match(src, /\{delaiFiche !== null && \(\s*<span className="etiquette etiquette-neutre">\s*⏱️\{" "\}\s*\{delaiFiche\}/);
  assert.match(src, /<ProductCommitmentDetails value=\{commitments\?\.get\(product\.id\)\}[^>]*listedDelay=\{delaiFiche\}/);
});

test("mention générique : retirée pour un service qui annonce un délai, inchangée ailleurs", () => {
  // Positif : un délai déclaré (0 compris) supprime la mention.
  assert.equal(deliveryNoticeKey(KIND_SERVICE, { zone: null, days: 0 }), null);
  assert.equal(deliveryNoticeKey(KIND_SERVICE, { zone: null, days: 3 }), null);
  // Négatif : un service sans délai garde la mention actuelle.
  assert.deepEqual(deliveryNoticeKey(KIND_SERVICE, { zone: null, days: null }), { key: "product.delivery" });
  assert.deepEqual(deliveryNoticeKey(KIND_SERVICE), { key: "product.delivery" });
  // Fichier et physique : inchangés, délai ou pas.
  assert.deepEqual(deliveryNoticeKey(KIND_FILE, { zone: null, days: 3 }), { key: "product.delivery" });
  assert.deepEqual(deliveryNoticeKey(KIND_FILE, { zone: null, days: null }), { key: "product.delivery" });
  assert.deepEqual(deliveryNoticeKey(KIND_PHYSICAL, { zone: null, days: 3 }), { key: "product.delivery.toAgree" });
  assert.deepEqual(deliveryNoticeKey(KIND_PHYSICAL, { zone: "Jacmel", days: 3 }), {
    key: "product.delivery.declared", params: { zone: "Jacmel", days: "3" },
  });
});

test("lien « Confirmer … avec le vendeur » : connexion sans compte, ancre avec compte", () => {
  // Le composant rend la cible qu'on lui donne…
  const connexion = `/connexion?next=${encodeURIComponent("/produit/formation#contacter-vendeur")}`;
  assert.match(rendre({ href: connexion }), new RegExp(`<a href="${connexion.replace(/[?]/g, "\\?").replace(/&/g, "&amp;")}"[^>]*>${fr.ask}</a>`));
  assert.match(rendre({}), new RegExp(`<a href="#contacter-vendeur"[^>]*>${fr.ask}</a>`));
  // …et la page choisit la cible selon la session, comme le bloc de remise physique.
  const src = readFileSync("app/produit/[slug]/page.tsx", "utf8");
  assert.match(src, /const connexionVendeur = `\/connexion\?next=\$\{encodeURIComponent\(`\/produit\/\$\{product\.slug\}#contacter-vendeur`\)\}`;/);
  assert.match(src, /<ProductCommitmentDetails value=\{commitments\?\.get\(product\.id\)\}[^>]*href=\{visiteur \? "#contacter-vendeur" : connexionVendeur\}/);
});

test("réassurance de paiement : plus de jargon, aucune promesse au-delà du vrai", () => {
  for (const lang of LANGS) {
    const v = DICT[lang]["product.secure"];
    assert.doesNotMatch(v, /serveur|server|servidor|sèvè/i, `${lang} : jargon technique`);
    assert.doesNotMatch(v, /garanti|guarant|garant|100\s*%/i, `${lang} : promesse`);
    assert.match(v, /Zabelie/, `${lang} : l'acteur qui vérifie n'est plus nommé`);
  }
  assert.equal(t("fr", "product.secure"), "✓ Zabelie vérifie votre paiement avant de valider la commande");
});
