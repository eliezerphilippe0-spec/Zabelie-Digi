import test from "node:test";
import assert from "node:assert/strict";
import { loadRoute } from "./helpers/route-harness";
import { CLE_PANIER_VISITEUR, MAX_OFFRES_VISITEUR, lirePanierVisiteur, modifierPanierVisiteur, referencesVisiteur, reprendrePanierVisiteur } from "../lib/panier-visiteur";
import { libellesPanierVisiteur } from "../lib/panier-visiteur-libelles";
import { LANGS } from "../lib/i18n";
import { recapitulatifPanier } from "../lib/panier-recapitulatif";

const a = "44444444-4444-4444-4444-444444444444";
const b = "55555555-5555-5555-5555-555555555555";
const c = "66666666-6666-6666-6666-666666666666";
function onglet(initial = "") {
  const cles = new Map([[CLE_PANIER_VISITEUR, initial]]);
  return {
    getItem: (cle: string) => cles.get(cle) ?? null,
    setItem: (cle: string, v: string) => { cles.set(cle, v); },
    removeItem: (cle: string) => { cles.delete(cle); },
  };
}

test("le panier de l’onglet ne conserve que des références uniques et se vide après le dernier retrait", () => {
  const local = onglet();
  for (const id of [a, b, a]) assert.equal(modifierPanierVisiteur(local, id, "ajout"), true);
  assert.equal(local.getItem(CLE_PANIER_VISITEUR), JSON.stringify([a, b]));
  assert.deepEqual(lirePanierVisiteur(onglet()), []);
  assert.equal(modifierPanierVisiteur(local, a, "retrait"), true);
  assert.deepEqual(lirePanierVisiteur(local), [b]);
  assert.equal(modifierPanierVisiteur(local, b, "retrait"), true);
  assert.equal(local.getItem(CLE_PANIER_VISITEUR), null);
});

test("un stockage inaccessible, corrompu ou saturé ne déclenche ni succès fictif ni perte de lignes", () => {
  assert.deepEqual(lirePanierVisiteur(onglet("{")), []);
  assert.deepEqual(lirePanierVisiteur(onglet(JSON.stringify([a, { id: b }, 12, "https://site", "nom@site.ht"]))), [a]);
  assert.equal(modifierPanierVisiteur(null, a, "ajout"), false);
  const bloque = { ...onglet(), setItem: () => { throw new Error("bloqué"); } };
  assert.equal(modifierPanierVisiteur(bloque, a, "ajout"), false);
  const prive = onglet(JSON.stringify([a]));
  const illisible = { ...prive, getItem: () => { throw new Error("bloqué"); } };
  assert.equal(modifierPanierVisiteur(illisible, b, "ajout"), false);
  assert.deepEqual(lirePanierVisiteur(prive), [a]);
  const pleine = Array.from({ length: MAX_OFFRES_VISITEUR }, (_, i) => "offre-" + i);
  const local = onglet(JSON.stringify(pleine));
  assert.equal(modifierPanierVisiteur(local, b, "ajout"), false);
  assert.deepEqual(lirePanierVisiteur(local), pleine);
  assert.deepEqual(referencesVisiteur([...pleine, a]), []);
  assert.deepEqual(referencesVisiteur(["produit-demo", b, b], true), [b]);
});

test("reprise sur refus et interruption : le réseau ne reçoit que les références présentes, jamais de suppression du compte", async () => {
  const local = onglet(JSON.stringify([a, b, c]));
  const recus: string[] = [];
  const ajout = async (id: string) => {
    recus.push(id);
    return id === a ? "ok" as const : id === b ? "refus" as const : "interruption" as const;
  };
  assert.equal(await reprendrePanierVisiteur([a, a, b, c], ajout, local), false);
  assert.equal(await reprendrePanierVisiteur([b], ajout, null), false);
  assert.deepEqual(recus, [a, b, c]);
  assert.deepEqual(lirePanierVisiteur(local), [b, c]);
  assert.equal(await reprendrePanierVisiteur([a, c, b], ajout, local), false);
  assert.deepEqual(recus, [a, b, c, c]);
  assert.equal(await reprendrePanierVisiteur([b, c], async () => "ok", local), true);
  assert.deepEqual(lirePanierVisiteur(local), []);
});

test("un changement de compte interrompt uniquement la reprise et n'autorise aucun ajout au nom d'un tiers", async () => {
  const lignes: string[] = [];
  const route = loadRoute("app/api/panier/route.ts", {
    "@/lib/supabase/server": { createClient: async () => ({
      auth: { getUser: async () => ({ data: { user: { id: "courant" } } }) },
      rpc: async (nom: string, args: unknown) => { lignes.push(nom + JSON.stringify(args)); return { error: null }; },
    }) },
  });
  const envoyer = (compteAttendu?: string) => route.POST(new Request("https://zabelie.test/api/panier", {
    method: "POST", body: JSON.stringify({ productId: a, compteAttendu }),
  }));
  assert.equal((await envoyer("ancien")).status, 409);
  assert.equal(lignes.length, 0);
  assert.equal((await envoyer("courant")).status, 200);
  assert.equal((await envoyer()).status, 200);
  assert.deepEqual(lignes, Array(2).fill("zabelie_cart_add" + JSON.stringify({ p_product_id: a })));
});

test("la lecture publique valide ses paramètres et ne retourne ni les données inattendues ni les offres hors sélection", async () => {
  let panne = false;
  const lectures: string[] = [];
  const { offresDuPanierVisiteur } = loadRoute("lib/panier-visiteur-serveur.ts", {
    "@/lib/panier-visiteur": { referencesVisiteur },
    "@/lib/panier-recapitulatif": { recapitulatifPanier },
    "@/lib/offre-essai": { estOffreEssai: () => false },
    "@/lib/products": {
      isSupabaseConfigured: () => true, CATALOGUE_PAGE_SIZE: 2,
      getPublishedProductsPage: async ({ productIds }: { productIds: string[] }) => {
        if (panne) throw new Error("indisponible");
        lectures.push(...productIds);
        return { items: [{ id: a, title: "Livre", slug: "livre", priceHTG: 250, creator: "Atelier", creatorId: "vendeur", autre: true }, { id: b }] };
      },
    },
  });
  assert.equal(JSON.stringify(await offresDuPanierVisiteur(["/forgé"])), JSON.stringify({
    offres: [], recap: { nombre: 0, total: 0, vendeurs: [] },
  }));
  assert.equal(lectures.length, 0);
  assert.equal(JSON.stringify(await offresDuPanierVisiteur([a, a])), JSON.stringify({
    offres: [{ id: a, title: "Livre", slug: "livre", creator: "Atelier", priceHTG: 250 }],
    recap: { nombre: 1, total: 250, vendeurs: [{ nom: "Atelier", nombre: 1, total: 250 }] },
  }));
  assert.deepEqual(lectures, [a]);
  panne = true;
  assert.equal(await offresDuPanierVisiteur([a]), null);
});

test("le sous-total relit les prix et écarte les démonstrations et les offres retirées", async () => {
  let prix = 390;
  const { offresDuPanierVisiteur } = loadRoute("lib/panier-visiteur-serveur.ts", {
    "@/lib/panier-visiteur": { referencesVisiteur },
    "@/lib/panier-recapitulatif": { recapitulatifPanier },
    "@/lib/offre-essai": { estOffreEssai: (slug: string) => slug === "demo" },
    "@/lib/products": {
      isSupabaseConfigured: () => true, CATALOGUE_PAGE_SIZE: 24,
      getPublishedProductsPage: async () => ({ items: [
        { id: a, title: "Livre", slug: "livre", priceHTG: prix, creator: "Atelier", creatorId: "vendeur" },
        { id: b, title: "Essai", slug: "demo", priceHTG: 5, creator: "Atelier", creatorId: "vendeur" },
      ] }),
    },
  });
  for (prix of [390, 425]) {
    const lecture = JSON.parse(JSON.stringify(await offresDuPanierVisiteur([a, b, c])));
    assert.equal(lecture.recap.total, prix);
    assert.equal(lecture.recap.nombre, 1);
    assert.equal(lecture.offres.length, 2);
  }
});

test("les consignes de reprise sont présentes dans les quatre langues", () => {
  for (const lang of LANGS) {
    for (const texte of Object.values(libellesPanierVisiteur(lang))) assert.ok(texte.trim());
  }
});
