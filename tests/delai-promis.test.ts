import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import { DICT, LANGS, t } from "@/lib/i18n";
import { marketplaceCopy } from "@/lib/marketplace-copy";
import { deliveryNoticeKey, KIND_FILE, KIND_PHYSICAL, KIND_SERVICE } from "@/lib/product-kind";

/**
 * V-23 — LE DÉLAI PROMIS SUR LA FICHE.
 *
 * Deux règles, décidées par le porteur le 2026-10-12 :
 *   1. UNE source : l'engagement du vendeur (`zabelie_product_commitments`,
 *      `0107`). La colonne historique `products.delivery_days` n'est plus lue
 *      par la fiche, /vendre ni l'API, et n'est plus écrite à la publication.
 *   2. Un PLAFOND : le délai promis ne dépasse pas `shipment_deadline_days`
 *      (`zabelie_fulfillment_limits`, `0043`). Au-delà, la commande partait
 *      vers le remboursement avant l'échéance que la fiche annonçait.
 *
 * Le plafond est LU en base partout — jamais écrit en dur : la limite est un
 * paramètre commercial, elle bouge par UPDATE sans redéploiement.
 */

const lire = (f: string) => readFileSync(f, "utf8");

test("la migration 0136 lit la limite en base et refuse au-delà, sans repli", () => {
  const sql = lire("supabase/migrations/0136_zabelie_delai_promis_plafond.sql");
  assert.ok(
    sql.trimStart().startsWith("select zabelie_migration_garde('0136_zabelie_delai_promis_plafond.sql');"),
    "la garde de migration doit ouvrir le fichier"
  );
  assert.match(sql, /from public\.zabelie_fulfillment_limits where key = 'shipment_deadline_days'/);
  assert.match(sql, /new\.delivery_days > v_max/, "la comparaison au plafond a disparu du trigger");
  assert.match(sql, /'commitment_days_over_limit'/);
  // Fail-closed : limite absente → refus, jamais « pas de limite ».
  assert.match(sql, /if v_max is null then\s+raise exception 'commitment_limit_missing'/);
  assert.doesNotMatch(sql, /coalesce\(\s*v_max/, "un repli sur la limite la rendrait contournable");
  // Les délais de prestation déjà saisis rejoignent la source unique.
  assert.match(sql, /insert into public\.zabelie_product_commitments \(product_id, delivery_days\)/);
});

test("les routes d'écriture lisent la limite en base, jamais un 365 ni un 5 en dur", () => {
  const engagements = lire("app/api/products/commitments/route.ts");
  assert.match(engagements, /lireLimiteRemise\(admin, "shipment_deadline_days", 5\)/);
  assert.match(engagements, /details\.delivery_days > max/);
  assert.match(engagements, /commitment_days_over_limit/, "le refus du trigger redeviendrait un 503 illisible");

  const publication = lire("app/api/products/route.ts");
  assert.match(publication, /lireLimiteRemise\(createAdminClient\(\), "shipment_deadline_days", 5\)/);
  assert.ok(publication.includes("d < 0 || d > max"));
  assert.match(publication, /admin\.rpc\("zabelie_save_product_commitment"/, "le délai saisi à la publication n'atteint plus l'engagement");
  assert.doesNotMatch(publication, /delivery_days:\s*deliveryDays/, "la publication réécrit la colonne historique : deux sources");
});

test("la fiche, /vendre et l'API v1 lisent le délai dans les engagements", () => {
  const fiche = lire("app/produit/[slug]/page.tsx");
  assert.match(fiche, /const joursPromis = commitmentApplicable \? delaiPromis\(engagement\) : null;/);
  assert.doesNotMatch(fiche, /product\.deliveryDays/, "la fiche relit la colonne historique");
  // La pastille vaut pour le physique ET la prestation : plus de filtre « service ».
  assert.match(fiche, /\{joursPromis != null && \(/);
  assert.match(fiche, /zone: engagement\?\.zones \?\? null, days: joursPromis/);

  const vendre = lire("app/vendre/page.tsx");
  assert.match(vendre, /lireLimiteRemise\(createAdminClient\(\), "shipment_deadline_days", 5\)/);
  assert.match(vendre, /maxDays=\{delaiMax\}/);
  assert.match(vendre, /delaiMax=\{delaiMax\}/);
  assert.match(vendre, /delivery_days: commitments \? delaiPromis\(commitments\.get\(p\.id\)\) : p\.delivery_days/);

  // Toute lecture de `delivery_days` dans l'API passe par la table des engagements.
  const api = lire("lib/api/v1/handlers.ts");
  const lectures = [...api.matchAll(/\.from\("([^"]+)"\)\s*\.select\(([^)]*)\)/g)];
  assert.ok(lectures.length > 5, "aucune lecture trouvée : le motif ne lit plus rien");
  for (const [, table, colonnes] of lectures) {
    if (colonnes.includes("delivery_days")) {
      assert.equal(table, "zabelie_product_commitments", `l'API v1 relit delivery_days dans ${table}`);
    }
  }
  assert.equal((api.match(/await lireDelaiPromis\(ctx, p\.id\)/g) ?? []).length, 2);

  const editeur = lire("components/product-commitment-editor.tsx");
  assert.match(editeur, /max=\{maxDays\}/);
  assert.doesNotMatch(editeur, /max=\{365\}/);
});

test("la mention physique accorde le délai et dit « le jour même » à 0", () => {
  const zone = "Cap-Haïtien";
  assert.deepEqual(deliveryNoticeKey(KIND_PHYSICAL, { zone, days: 0 }), {
    key: "product.delivery.declared.sameday", params: { zone, days: "0" },
  });
  assert.equal(deliveryNoticeKey(KIND_PHYSICAL, { zone, days: 1 })?.key, "product.delivery.declared.one");
  assert.equal(deliveryNoticeKey(KIND_PHYSICAL, { zone, days: 3 })?.key, "product.delivery.declared");
  // Les deux, ou aucune : sans zone ou sans délai, « à convenir ».
  for (const declared of [{ zone: "", days: 3 }, { zone: "  ", days: 3 }, { zone, days: null }, { zone, days: -1 }, { zone, days: 1.5 }, undefined]) {
    assert.equal(deliveryNoticeKey(KIND_PHYSICAL, declared)?.key, "product.delivery.toAgree");
  }
  assert.equal(deliveryNoticeKey(KIND_SERVICE, { zone, days: 2 })?.key, "product.delivery");
  assert.equal(deliveryNoticeKey(KIND_FILE)?.key, "product.delivery");

  assert.equal(t("fr", "product.delivery.declared.one", { zone, days: "1" }), "Livraison : Cap-Haïtien, sous 1 jour — indiqué par le vendeur");
  assert.equal(t("fr", "product.delivery.declared.sameday", { zone }), "Livraison : Cap-Haïtien, le jour même — indiqué par le vendeur");
  for (const lang of LANGS) {
    const v = (DICT[lang] as Record<string, string>)["product.delivery.declared.sameday"];
    assert.ok(v?.includes("{zone}") && !v.includes("{days}"), `${lang} : « jour même » sans compteur, avec la zone`);
  }
});

test("les messages de limite portent la valeur lue, dans les quatre langues", () => {
  for (const lang of LANGS) {
    const api = (DICT[lang] as Record<string, string>)["api.delivery.days"];
    assert.ok(api.includes("{max}") && !api.includes("365"), `${lang} : api.delivery.days doit porter {max}`);
    const copy = marketplaceCopy(lang);
    for (const cle of ["daysMax", "daysOverLimit"] as const) {
      assert.ok(copy[cle].includes("{max}"), `${lang} : ${cle} doit porter {max}`);
    }
  }
  assert.equal(t("fr", "api.delivery.days", { max: "5" }), "Délai de livraison : entre 0 (jour même) et 5 jours.");
});
