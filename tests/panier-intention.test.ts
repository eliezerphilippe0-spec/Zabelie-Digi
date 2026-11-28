import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import {
  CLE_INTENTION_PANIER,
  DUREE_INTENTION_PANIER_MS,
  poserIntentionPanier,
  reprendreIntentionPanier,
} from "@/lib/intention-panier";

/**
 * L'INTENTION D'AJOUT SURVIT À LA CONNEXION — une fois, pas plus.
 *
 * Constat sur zabelie.com : visiteur non connecté, clic « Ajouter au panier »,
 * connexion, retour sur la fiche… panier vide, rien ne le dit. Ces tests
 * tiennent la logique pure (`lib/intention-panier.ts`) : un cas positif connu
 * et chaque cas négatif connu, puis le câblage du composant.
 */

const PRODUIT = "e55a1000-0000-4000-8000-0000000000a1";
const AUTRE = "e55a1000-0000-4000-8000-0000000000b2";
const T0 = 1_800_000_000_000;

function memoire() {
  const m = new Map<string, string>();
  return {
    m,
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
    removeItem: (k: string) => void m.delete(k),
  };
}

function bloque() {
  const lever = () => { throw new DOMException("Storage unavailable", "SecurityError"); };
  return { getItem: lever, setItem: lever, removeItem: lever };
}

test("PI1 — positif : intention fraîche, même produit, connecté → un ajout, intention effacée", () => {
  const s = memoire();
  poserIntentionPanier(s, PRODUIT, T0);
  assert.deepEqual(JSON.parse(s.m.get(CLE_INTENTION_PANIER)!), { productId: PRODUIT, at: T0 });
  assert.equal(reprendreIntentionPanier(s, { productId: PRODUIT, connecte: true, maintenant: T0 + 60_000 }), true);
  assert.equal(s.m.has(CLE_INTENTION_PANIER), false, "usage unique : effacée dès la consommation");
});

test("PI2 — déjà consommée : la seconde lecture (rechargement, second bouton) ne rejoue rien", () => {
  const s = memoire();
  poserIntentionPanier(s, PRODUIT, T0);
  assert.equal(reprendreIntentionPanier(s, { productId: PRODUIT, connecte: true, maintenant: T0 + 1 }), true);
  assert.equal(reprendreIntentionPanier(s, { productId: PRODUIT, connecte: true, maintenant: T0 + 2 }), false);
});

test("PI3 — expirée (30 min) : aucun ajout, et elle est effacée", () => {
  const s = memoire();
  poserIntentionPanier(s, PRODUIT, T0);
  assert.equal(reprendreIntentionPanier(s, { productId: PRODUIT, connecte: true, maintenant: T0 + DUREE_INTENTION_PANIER_MS }), false);
  assert.equal(s.m.has(CLE_INTENTION_PANIER), false);
  // La borne est juste sous les 30 minutes, pas au-delà.
  poserIntentionPanier(s, PRODUIT, T0);
  assert.equal(reprendreIntentionPanier(s, { productId: PRODUIT, connecte: true, maintenant: T0 + DUREE_INTENTION_PANIER_MS - 1 }), true);
});

test("PI4 — horodatage dans le futur ou intention illisible : aucun ajout, effacée", () => {
  const s = memoire();
  poserIntentionPanier(s, PRODUIT, T0 + 60_000);
  assert.equal(reprendreIntentionPanier(s, { productId: PRODUIT, connecte: true, maintenant: T0 }), false);
  assert.equal(s.m.has(CLE_INTENTION_PANIER), false);
  for (const brut of ["{json-incomplet", "null", JSON.stringify({ productId: PRODUIT }), JSON.stringify({ productId: 7, at: T0 })]) {
    s.m.set(CLE_INTENTION_PANIER, brut);
    assert.equal(reprendreIntentionPanier(s, { productId: PRODUIT, connecte: true, maintenant: T0 }), false, brut);
    assert.equal(s.m.has(CLE_INTENTION_PANIER), false, brut);
  }
});

test("PI5 — autre produit : aucun ajout, l'intention reste pour sa propre fiche", () => {
  const s = memoire();
  poserIntentionPanier(s, PRODUIT, T0);
  assert.equal(reprendreIntentionPanier(s, { productId: AUTRE, connecte: true, maintenant: T0 + 1 }), false);
  assert.equal(s.m.has(CLE_INTENTION_PANIER), true);
});

test("PI6 — revenu non connecté (connexion abandonnée) : aucun ajout, donc aucun appel ni boucle", () => {
  const s = memoire();
  poserIntentionPanier(s, PRODUIT, T0);
  assert.equal(reprendreIntentionPanier(s, { productId: PRODUIT, connecte: false, maintenant: T0 + 1 }), false);
  assert.equal(s.m.has(CLE_INTENTION_PANIER), true, "laissée à expirer, pas rejouée");
});

test("PI7 — stockage indisponible : ni levée ni ajout, le comportement d'avant reste", () => {
  assert.doesNotThrow(() => poserIntentionPanier(bloque(), PRODUIT, T0));
  assert.doesNotThrow(() => poserIntentionPanier(null, PRODUIT, T0));
  assert.equal(reprendreIntentionPanier(bloque(), { productId: PRODUIT, connecte: true, maintenant: T0 }), false);
  assert.equal(reprendreIntentionPanier(null, { productId: PRODUIT, connecte: true, maintenant: T0 }), false);
});

test("PI8 — effacement impossible : rien ne part (sinon un ajout à chaque rechargement)", () => {
  const s = memoire();
  poserIntentionPanier(s, PRODUIT, T0);
  const sansEffacement = { ...s, removeItem: () => { throw new DOMException("quota", "QuotaExceededError"); } };
  assert.equal(reprendreIntentionPanier(sansEffacement, { productId: PRODUIT, connecte: true, maintenant: T0 + 1 }), false);
});

/** Retire les commentaires : l'assertion porte sur ce qui s'exécute. */
const sansCommentaires = (s: string) =>
  s.replace(/\{\/\*[\s\S]*?\*\/\}|\/\*[\s\S]*?\*\//g, " ").replace(/(^|[^:"'`])\/\/[^\n]*/g, "$1 ");

test("PI9 — câblage : l'intention est posée seulement sur le 401 d'un clic, et une reprise ne redirige jamais", () => {
  const code = sansCommentaires(readFileSync("components/add-to-cart.tsx", "utf8"));
  const connexion = /if \(issue\.etat === "connexion"\) \{([\s\S]*?)router\.push\(issue\.vers\);/.exec(code)?.[1] ?? "";
  assert.match(connexion, /if \(reprise\) \{\s*setEtat\("repos"\);\s*return;\s*\}/, "une reprise renvoyée vers la connexion bouclerait");
  assert.match(connexion, /if \(connecte !== undefined\) poserIntentionPanier\(stockageSession\(\), productId, Date\.now\(\)\);/);
  assert.equal(code.match(/poserIntentionPanier\(/g)?.length, 1, "aucune autre pose que celle du clic");
  assert.match(code, /if \(connecte === undefined\) return;\s*if \(!reprendreIntentionPanier\(stockageSession\(\), \{ productId, connecte, maintenant: Date\.now\(\) \}\)\) return;\s*queueMicrotask\(\(\) => void ajouter\(true\)\);/);
  // Aucune lecture d'URL : un lien forgé ne doit pas pouvoir remplir un panier.
  assert.doesNotMatch(code, /useSearchParams|location\.(search|hash)|searchParams/);
});

test("PI10 — couverture : seule la fiche active la reprise ; l'assistant et la feuille d'essayage gardent l'ancien geste", () => {
  const fiche = readFileSync("app/produit/[slug]/page.tsx", "utf8");
  assert.match(fiche, /<AddToCart productId=\{product\.id\} labels=\{libellesPanier\} connecte=\{Boolean\(visiteur\)\} \/>/);
  for (const f of ["components/shopping-assistant.tsx", "components/essayage-feuille.tsx"]) {
    assert.doesNotMatch(readFileSync(f, "utf8"), /<AddToCart[^>]*connecte=/, f);
  }
});
