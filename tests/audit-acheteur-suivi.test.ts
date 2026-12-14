import { test } from "node:test";
import assert from "node:assert/strict";
import { loadRoute } from "./helpers/route-harness";
import { lireDestination, pourUnProche } from "../lib/destination-visite";
import { ordreVitrine } from "../lib/catalogue-universes";
import { KIND_SERVICE, KIND_PHYSICAL } from "../lib/product-kind";
import * as suivi from "../lib/suivi-proche";
import * as collections from "../lib/collections";
import { bilanAcheteurs, type AchatObserve } from "../lib/indicateurs-marche";
import { selonFraicheur } from "../lib/home-sourcing";
import { reponsesRecentes } from "../lib/reputation-boutique";

test("la révision des offres préserve le catalogue et place les essais en dernier", () => {
  const liste = ["formation-en-ia-4fcvl", "expire", "inconnu", "confirme"].map(id => ({ id, slug: id, creatorId: "a", kind: KIND_SERVICE } as const));
  const fin = Date.now();
  const tri = selonFraicheur(liste, new Map(["expire", "confirme"].map(id => [id, {
    product_id: id, availability_confirmed_at: new Date(id === "expire" ? 0 : fin).toISOString(),
    zones: "", pickup: "", delivery_days: null, fees: "quote", next_available: null,
  }])), fin);
  assert.deepEqual(tri.map(p => p.id), ["confirme","inconnu","expire","formation-en-ia-4fcvl"]);
  assert.equal(liste[0].id, "formation-en-ia-4fcvl");
});

test("les réponses publiques sont datées, dédupliquées et agrégées au seuil", () => {
  const fin = Date.now();
  const lignes = [1,2,3,8,15].map(n => ({ id: String(n), rating: 4, comment: null, buyerName: null,
    createdAt: new Date(fin - n * 3600000).toISOString(), reponse: { texte: "Merci", le: new Date(fin).toISOString() } }));
  assert.deepEqual(reponsesRecentes([...lignes,lignes[0]], fin), { n: 5, heures: 3 });
  assert.equal(reponsesRecentes(lignes.slice(1), fin), null);
  assert.equal(reponsesRecentes(lignes, fin - 1), null);
});

test("un panier multi-vendeur, un essai ou une réception automatique ne gonflent pas le bilan", () => {
  const fin = Date.now();
  const profil = { is_test: false, suspended_at: null };
  const achat = (jours: number, m: Partial<AchatObserve> = {}): AchatObserve => ({
    buyer: profil, buyer_id: "a", product_id: "b", products: { seller_id: "c", seller: profil, title: "" },
    amount_htg: 500, status: "delivered", payments: [{ status: "confirmed" }], zabelie_payment_is_live: true,
    group_id: "g", created_at: new Date(fin - jours * 86400000).toISOString(),
    remise: { status: "received", auto_received: false }, ...m,
  });
  const lot = [achat(40), achat(39), achat(29, { remise: { status: "received", auto_received: true } }),
    achat(28, { group_id: null, zabelie_payment_is_live: false }), achat(9, { buyer_id: "d", status: "disputed" })];
  assert.deepEqual(bilanAcheteurs(lot, fin), { eligibles: 1, revenus: 0, suivis: 2, recus: 0, litiges: 1, annules: 0 });
  assert.equal(bilanAcheteurs([...lot, achat(23, { group_id: null })], fin).revenus, 1);
});

test("la destination mémorisée distingue le trajet du proche et la zone du visiteur", () => {
  const v = lireDestination(JSON.stringify({ proche: true, ici: "/catalogue?zd=nord", ailleurs: "/catalogue?zd=ouest&zk=delmas" }));
  assert.ok(pourUnProche(v, "ouest", "delmas"));
  assert.equal(pourUnProche(v, "nord", "cap"), false);
  assert.equal(pourUnProche({ ...v, proche: false }, "ouest", "delmas"), false);
  for (const entree of [null, "[", "null", "{}", "x".repeat(1025)]) assert.equal(lireDestination(entree).proche, false);
  assert.equal(ordreVitrine([{ kind: KIND_SERVICE }])[0].key, "services");
  assert.deepEqual(ordreVitrine([{ kind: KIND_PHYSICAL }]).map(u => u.key), ["objets","numerique","services"]);
});

test("suivi du proche, la commande reste au titulaire et les litiges restent privés", async () => {
  const commande = "00000000-0000-0000-0000-000000000012";
  let empreinte: string | null = null;
  let lectures = 0;
  let etat = "shipped";
  const actions = loadRoute("lib/suivi-proche-serveur.ts", {
    "./suivi-proche": suivi,
    "@/lib/collections": collections,
    "@/lib/auth": { getCurrentUser: async () => ({ id: "titulaire" }), requireActiveAccount: async () => null },
    "@/lib/supabase/admin": { createAdminClient: () => ({
      async rpc(nom: string, params: { p_empreinte: string | null; p_acheteur?: string; p_commande?: string }) {
        if (nom === "zabelie_gerer_suivi_proche") {
          assert.equal(params.p_acheteur, "titulaire");
          assert.equal(params.p_commande, commande);
          empreinte = params.p_empreinte;
          return { data: true };
        }
        assert.equal(nom, "zabelie_lire_suivi_proche");
        lectures++;
        return { data: empreinte && empreinte === params.p_empreinte ? etat : null };
      },
    }) },
  }) as unknown as typeof import("../lib/suivi-proche-serveur");
  assert.equal(await actions.gererPartage(commande, "autre", "creer"), null);
  assert.equal(await actions.consulterPartage(commande), null);
  assert.equal(lectures, 0);
  const r = await actions.gererPartage(commande, "titulaire", "creer");
  assert.ok(r?.lien);
  assert.notEqual(empreinte, r.lien);
  assert.equal(await actions.consulterPartage(r.lien), "shipped");
  etat = "disputed_by_buyer";
  assert.equal(await actions.consulterPartage(r.lien), null);
  etat = "received";
  assert.equal(await actions.consulterPartage(r.lien), "received");
  await actions.gererPartage(commande, "titulaire", "revoquer");
  assert.equal(await actions.consulterPartage(r.lien), null);
  assert.equal(suivi.etapeAchat("paid", "shipped"), "check");
  assert.equal(suivi.etapeAchat("disputed", "shipped"), "support");
  assert.equal(suivi.etapeAchat("pending"), null);
  assert.equal(suivi.etapeAchat("refunded", "action_required"), null);
});
