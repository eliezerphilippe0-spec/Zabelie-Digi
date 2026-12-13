import { test } from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { ProductCommitmentDetails } from "../components/product-commitment-details";
import { presentationFiche } from "../lib/fiche-acheteur";
import { KIND_FILE, KIND_PHYSICAL, KIND_SERVICE } from "../lib/product-kind";
import { LANGS, t, tn } from "../lib/i18n";
import { marketplaceCopy } from "../lib/marketplace-copy";
import type { ProductCommitment } from "../lib/product-commitments";

const engagement: ProductCommitment = {
  product_id: "test", pickup: "", zones: "Jacmel", delivery_days: 3, fees: "quote",
  next_available: null, availability_confirmed_at: null,
};
const src = readFileSync("app/produit/[slug]/page.tsx", "utf8");

test("La prestation distingue le délai prévu, le créneau et le contact avant achat", () => {
  for (const lang of LANGS) {
    const { labels, guide, mentionFrais, afficherMention } = presentationFiche(lang, KIND_SERVICE, undefined, false);
    const physique = marketplaceCopy(lang);
    const html = renderToStaticMarkup(createElement(ProductCommitmentDetails, {
      labels, locale: lang, listedDelay: t(lang, "product.delivery.sameday"),
    }));
    assert.ok(html.includes(t(lang, "product.service.details")));
    assert.ok(html.includes(t(lang, "product.delivery.sameday")));
    assert.ok(html.includes(t(lang, "product.service.prepare")));
    assert.ok(html.includes(physique.unknown));
    assert.ok(!html.includes(physique.missingRest) && !html.includes(physique.ask));
    assert.equal(guide, null);
    assert.equal(mentionFrais, false);
    assert.equal(afficherMention, false);
    assert.doesNotMatch(t(lang, "product.service"), /après paiement|apre peman|after payment|tras el pago/i);
    for (const days of [1, 3]) {
      const msg = tn(lang, days, "product.delivery.days.one", "product.delivery.days", { days: String(days) });
      assert.ok(msg.includes(String(days)));
      assert.doesNotMatch(msg, /livraison|livrezon|delivery|entrega/i);
    }
  }
});

test("Le délai précisé par le vendeur prévaut. Une échéance absente ne masque pas le délai de la fiche", () => {
  const { labels } = presentationFiche("fr", KIND_SERVICE, engagement, true);
  const rendre = (value: ProductCommitment) => renderToStaticMarkup(createElement(ProductCommitmentDetails, {
    labels, locale: "fr", value, listedDelay: "Un jour", canContact: false, sameDay: t("fr", "product.delivery.sameday"),
  }));
  const html = rendre(engagement);
  assert.ok(html.includes("Jacmel") && html.includes("<dd>3</dd>"));
  assert.ok(!html.includes("Un jour") && !html.includes("#contacter-vendeur"));
  assert.ok(rendre({ ...engagement, delivery_days: null }).includes("Un jour"));
  const jourMeme = rendre({ ...engagement, delivery_days: 0 });
  assert.ok(jourMeme.includes(t("fr", "product.delivery.sameday")) && !jourMeme.includes("Un jour"));
  const recent = rendre({ ...engagement, availability_confirmed_at: new Date().toISOString() });
  assert.ok(recent.includes(labels.confirmed) && !recent.includes(labels.unknown));
  const perime = rendre({ ...engagement, availability_confirmed_at: "2024-01-01T00:00:00Z" });
  assert.ok(!perime.includes(labels.confirmed) && perime.includes(labels.unknown));
});

test("Les guides respectent le rayon et la langue. Les frais connus et les paiements fermés ne donnent pas de consigne trompeuse", () => {
  for (const lang of LANGS) {
    const objet = presentationFiche(lang, KIND_PHYSICAL, engagement, false);
    const inclus = presentationFiche(lang, KIND_PHYSICAL, { ...engagement, fees: "included" }, true);
    const fichier = presentationFiche(lang, KIND_FILE, undefined, true);
    assert.equal(objet.guide?.href, `/guides/${lang}/acheter-pour-un-proche`);
    assert.equal(fichier.guide?.href, `/guides/${lang}/produits-numeriques`);
    assert.equal(objet.mentionFrais, true);
    assert.equal(inclus.mentionFrais, false);
    assert.equal(fichier.mentionFrais, false);
    assert.equal(fichier.afficherMention, false);
    assert.equal(presentationFiche(lang, KIND_FILE, undefined, false).afficherMention, true);
  }
  assert.match(src, /!aucunRail && <p[^>]*>\{supportCopy\(lang\).trustLocal\}/);
  assert.match(src, /!aucunRail && isDownloadable\(product\.kind\)/);
  assert.match(src, /deliveryBulletKey && \(isService\(product\.kind\) \? product\.creatorId && !estVendeur : !aucunRail\)/);
  assert.match(src, /fiche\.afficherMention && delivery/);
  assert.match(src, /!aucunRail && \(\s*<div className="mt-8 text-center">/);
});
