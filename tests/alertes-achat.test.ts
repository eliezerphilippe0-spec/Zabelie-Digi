import test from "node:test";
import assert from "node:assert/strict";
import { database, loadRoute } from "./helpers/route-harness";
import * as alertes from "../lib/alertes-achat";
import { AUCUNE_ALERTE, enBaisse, marquerCommeLu, type BilanAlertes } from "../lib/alertes-achat";
import { espaceAlertes } from "../lib/alertes-achat-compte";
import { ouvrirAlertes, sauverAlertes } from "../lib/alertes-achat-local";
import { libellesAlertes } from "../lib/alertes-achat-libelles";
import { LANGS } from "../lib/i18n";
import * as collections from "../lib/collections";

const moi = "11111111-1111-1111-1111-111111111111";
const boutique = "22222222-2222-2222-2222-222222222222";
const id = "44444444-4444-4444-4444-444444444444";
const espace = espaceAlertes(moi);
const choix = { prix: [{ id, prix: 1500 }], boutiquesDepuis: 100 };
const offre = { id, prix: 1450, slug: "filtre", titre: "Filtre", boutique: "Garage" };

function appareil() {
  const donnees = new Map<string, string>();
  return {
    getItem: (cle: string) => donnees.get(cle) ?? null,
    removeItem: (cle: string) => { donnees.delete(cle); },
    setItem: (cle: string, valeur: string) => { donnees.set(cle, valeur); },
  };
}

test("aucun accord par défaut, sélection par compte, contrôle d’intégrité et révocation complète", async () => {
  const local = appareil();
  assert.deepEqual(await ouvrirAlertes(espace, null), AUCUNE_ALERTE);
  assert.equal(await sauverAlertes(local, espace, null, choix), true);
  const brut = local.getItem(espace.cle);
  assert.ok(brut);
  for (const valeur of [moi, id, espace.portee]) assert.ok(!(espace.cle + brut).includes(valeur));
  assert.deepEqual(await ouvrirAlertes(espace, brut), choix);
  assert.notEqual(espace.cle, espaceAlertes(boutique).cle);
  assert.equal(await ouvrirAlertes(espaceAlertes(boutique), brut), null);
  assert.equal(await ouvrirAlertes(espace, brut.slice(3)), null);
  assert.equal(await sauverAlertes(local, espace, brut, AUCUNE_ALERTE), true);
  assert.equal(local.getItem(espace.cle), null);
  assert.equal(await sauverAlertes(local, espace, brut, choix), false, "le retour tardif ne réactive pas un accord retiré");
});

test("lecture bloquée, quota et sélection invalide ne créent pas d’alertes", async () => {
  const stockage = appareil();
  const echec = () => { throw new Error("blocage"); };
  assert.equal(await sauverAlertes({ ...stockage, setItem: echec }, espace, null, choix), false);
  assert.equal(await sauverAlertes({ ...stockage, getItem: echec }, espace, null, choix), false);
  assert.equal(await sauverAlertes(stockage, espace, null, { ...choix, prix: [...choix.prix, ...choix.prix] }), false);
  assert.equal(await sauverAlertes(stockage, espace, null, { ...choix, boutiquesDepuis: 0 }), false);
  assert.equal(stockage.getItem(espace.cle), null);
});

test("baisse stricte, comparaison par identifiant, aucun prix inventé ni répétition après lecture", () => {
  const repere = choix.prix[0];
  assert.ok(enBaisse(repere, offre));
  assert.ok(!enBaisse(repere, { ...offre, id: boutique }));
  assert.ok(!enBaisse(repere, undefined));
  for (const prix of [-10, 0, 1500, 1600, NaN, Infinity, 1.2]) assert.ok(!enBaisse(repere, { id, prix }));
  const lu = marquerCommeLu(choix, { a: 200, offres: [offre], nouveautes: [offre] });
  assert.deepEqual(lu, { boutiquesDepuis: 200, prix: [{ id, prix: 1450 }] });
  assert.ok(!enBaisse(lu.prix[0], offre));
  assert.deepEqual(marquerCommeLu(lu, { a: 300, offres: [{ ...offre, prix: 1800 }], nouveautes: [] }), lu);
});

function action(panne = false) {
  const ids: string[][] = [];
  const date = (ms: number) => new Date(ms).toISOString();
  const produit = { id, price_htg: 1450, seller_id: boutique, title: "Filtre", slug: "filtre", seller: { display_name: "Garage" }, created_at: date(400) };
  const db = database(({ table }) => {
    if (panne) return { data: null, error: { code: "503" } };
    if (table === "zabelie_shop_follows") return { data: [{ seller_id: boutique, created_at: date(300) }] };
    return { data: [
      produit, produit,
      { ...produit, id: moi, created_at: date(300) },
      { ...produit, id: moi, seller_id: moi },
      { ...produit, id: moi, created_at: "inconnu" },
      { ...produit, id: moi, created_at: "2999-05-13" },
    ] };
  });
  const route = loadRoute("lib/alertes-achat-serveur.ts", {
    "@/lib/alertes-achat": alertes,
    "@/lib/alertes-achat-compte": { espaceAlertes },
    "@/lib/collections": collections,
    "@/lib/supabase/server": { createClient: async () => ({ ...db, auth: { getUser: async () => ({ data: { user: { id: moi } } }) } }) },
    "@/lib/products": {
      isSupabaseConfigured: () => true,
      getPublishedProductsPage: async ({ productIds }: { productIds: string[] }) => {
        ids.push(productIds);
        const p = { id, title: "Filtre", slug: "filtre", creatorId: boutique, creator: "Garage", priceHTG: 1450, autre: "test" };
        return { items: [p, { ...p, id: boutique }, { ...p, priceHTG: null }, { ...p, creatorId: moi }] };
      },
    },
  });
  const lire = route.consulterAlertes as unknown as (portee: string, ids: string[], depuis: number | null) => Promise<BilanAlertes | null>;
  return { db, lire, ids };
}

test("changement de compte, identifiants invalides et dépassement de limite arrêtent toute lecture du catalogue ou des suivis", async () => {
  const { lire, db, ids } = action();
  assert.equal(await lire(espaceAlertes(boutique).portee, [id], 1), null);
  for (const entree of [[id, id], ["x"], Array(25).fill(id)]) assert.equal(await lire(espace.portee, entree, 1), null);
  assert.equal(await lire(espace.portee, [id], -5), null);
  assert.equal(await lire(espace.portee, [id], Date.now() + 50000), null);
  assert.equal(db.queries.length + ids.length, 0);
});

test("le consentement prix seul ne lit aucune boutique suivie, projection publique limitée à la sélection et au prix valide", async () => {
  const { lire, db, ids } = action();
  const resultat = await lire(espace.portee, [id], null);
  assert.equal(JSON.stringify(resultat?.offres), JSON.stringify([{ id, titre: "Filtre", slug: "filtre", boutique: "Garage", prix: 1450 }]));
  assert.deepEqual(ids, [[id]]);
  assert.equal(db.queries.length, 0);
});

test("nouveautés postérieures à l’accord ET au suivi, acheteur de session, disponibilité vérifiée, panne distinguée de l’absence", async () => {
  const { lire, db, ids } = action();
  const resultat = await lire(espace.portee, [], 200);
  assert.deepEqual(Array.from(resultat?.nouveautes ?? [], p => p.id), [id]);
  assert.ok(db.queries[0].steps.some(([op, [col, v]]) => op === "eq" && col === "user_id" && v === moi));
  assert.ok(db.queries[1].steps.some(([op, [col, v]]) => op === "eq" && col === "status" && v === "published"));
  assert.ok(db.queries[1].steps.some(([op, [col, v]]) => op === "eq" && col === "in_stock" && v === true));
  assert.equal((await lire(espace.portee, [], 400))?.nouveautes.length, 0);
  assert.equal(ids.length, 0);
  assert.equal(await action(true).lire(espace.portee, [], 200), null);
});

test("les actions, le consentement et les explications sont disponibles dans les quatre langues", () => {
  for (const lang of LANGS) {
    const textes = libellesAlertes(lang);
    for (const texte of Object.values(textes)) assert.ok(texte.trim());
    assert.notEqual(textes.suivre, textes.arreter);
    assert.notEqual(textes.activer, textes.couper);
  }
});
