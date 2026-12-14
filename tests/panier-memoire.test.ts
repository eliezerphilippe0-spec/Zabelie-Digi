import test from "node:test";
import assert from "node:assert/strict";
import { CLE_PANIER_VISITEUR, lirePanierVisiteur, modifierPanierVisiteur, reprendrePanierVisiteur } from "../lib/panier-visiteur";
import { CLE_PANIER_APPAREIL, memoriserPanier, panierActif, purgerPanierExpire } from "../lib/panier-visiteur-memoire";
import { recapitulatifPanier } from "../lib/panier-recapitulatif";

const a = "44444444-4444-4444-4444-444444444444";
const b = "55555555-5555-5555-5555-555555555555";
const septJours = 7 * 24 * 60 * 60 * 1000;
function memoire() {
  const map = new Map<string, string>();
  return {
    getItem: (cle: string) => map.get(cle) ?? null,
    setItem: (cle: string, v: string) => { map.set(cle, v); },
    removeItem: (cle: string) => { map.delete(cle); },
  };
}

test("sélection privée par défaut, accord pour sept jours fixes, retrait visible dans les deux onglets", () => {
  const ici = memoire(), ailleurs = memoire(), appareil = memoire();
  let date = 100;
  const panier = (onglet = ici) => panierActif(onglet, appareil, () => date);
  assert.ok(modifierPanierVisiteur(panier().stockage, a, "ajout"));
  assert.equal(appareil.getItem(CLE_PANIER_APPAREIL), null);
  assert.deepEqual(lirePanierVisiteur(panier(ailleurs).stockage), []);
  assert.ok(memoriserPanier(ici, appareil, date));
  assert.equal(ici.getItem(CLE_PANIER_VISITEUR), null);
  assert.deepEqual(JSON.parse(appareil.getItem(CLE_PANIER_APPAREIL)!), { expiration: 100 + septJours, ids: [a] });
  date++;
  assert.ok(modifierPanierVisiteur(panier(ailleurs).stockage, b, "ajout"));
  assert.deepEqual(lirePanierVisiteur(panier().stockage), [a, b]);
  assert.equal(panier().expiration, 100 + septJours);
  assert.ok(modifierPanierVisiteur(panier().stockage, a, "retrait"));
  assert.deepEqual(lirePanierVisiteur(panier(ailleurs).stockage), [b]);
  assert.ok(modifierPanierVisiteur(panier().stockage, b, "retrait"));
  assert.equal(appareil.getItem(CLE_PANIER_APPAREIL), null);
  assert.equal(panier().expiration, null);
});

test("un délai expiré ou une révocation empêche la réapparition du panier, même pendant une reprise", async () => {
  const ici = memoire(), appareil = memoire();
  let date = 100;
  const panier = () => panierActif(ici, appareil, () => date);
  for (const id of [a, b]) modifierPanierVisiteur(ici, id, "ajout");
  assert.ok(memoriserPanier(ici, appareil, date));
  const avant = panier();
  date += septJours;
  assert.deepEqual(lirePanierVisiteur(panier().stockage), []);
  assert.equal(modifierPanierVisiteur(avant.stockage, b, "ajout"), false);
  purgerPanierExpire(appareil, date);
  assert.equal(appareil.getItem(CLE_PANIER_APPAREIL), null);
  for (const id of [a, b]) modifierPanierVisiteur(ici, id, "ajout");
  assert.ok(memoriserPanier(ici, appareil, date));
  const ajouts: string[] = [];
  await reprendrePanierVisiteur([a, b], async id => {
    ajouts.push(id);
    appareil.removeItem(CLE_PANIER_APPAREIL);
    return "ok";
  }, panier().stockage);
  assert.deepEqual(ajouts, [a]);
  assert.deepEqual(lirePanierVisiteur(panier().stockage), []);
});

test("un blocage ou un autre panier déjà mémorisé préserve les sélections privées", () => {
  const ici = memoire(), ailleurs = memoire(), appareil = memoire();
  modifierPanierVisiteur(ici, a, "ajout");
  modifierPanierVisiteur(ailleurs, b, "ajout");
  const bloquer = () => { throw new Error("stockage bloqué"); };
  assert.equal(memoriserPanier(ici, null), false);
  assert.equal(memoriserPanier(ici, { ...appareil, setItem: bloquer }), false);
  assert.equal(memoriserPanier({ ...ici, removeItem: bloquer }, appareil), false);
  assert.equal(appareil.getItem(CLE_PANIER_APPAREIL), null);
  assert.ok(memoriserPanier(ici, appareil));
  assert.equal(memoriserPanier(ailleurs, appareil), false);
  assert.deepEqual(lirePanierVisiteur(panierActif(ailleurs, appareil).stockage), [b]);
  assert.deepEqual(lirePanierVisiteur(panierActif(ici, appareil).stockage), [a]);
});

test("les sous-totaux serveur distinguent deux vendeurs homonymes et ignorent les doublons", () => {
  const premiere = { id: a, creator: "Atelier", creatorId: "vendeur-1", priceHTG: 1500 };
  const autres = [{ ...premiere, id: b, priceHTG: 500 }, { ...premiere, id: "c", creatorId: "vendeur-2", priceHTG: 0 }];
  assert.deepEqual(recapitulatifPanier([premiere, premiere, ...autres]), {
    nombre: 3, total: 2000,
    vendeurs: [{ nom: "Atelier", nombre: 2, total: 2000 }, { nom: "Atelier", nombre: 1, total: 0 }],
  });
  assert.deepEqual(recapitulatifPanier([]), { nombre: 0, total: 0, vendeurs: [] });
  assert.throws(() => recapitulatifPanier([{ ...premiere, priceHTG: -10 }]));
  assert.throws(() => recapitulatifPanier([{ ...premiere, priceHTG: Number.MAX_SAFE_INTEGER }, ...autres]));
});
