import { test } from "node:test";
import assert from "node:assert/strict";
import { KIND_PHYSICAL, KIND_SERVICE } from "../lib/product-kind";
import { ShoppingIntentSchema, nextShoppingQuestion, rankShoppingCandidates, termesAssistant, type ShoppingCandidate } from "../lib/shopping-ai";
import { SHOPPING_COPY } from "../lib/shopping-ai-copy";
import { bornerExtraction, lirePhraseAchat } from "../lib/shopping-ai-phrase";
import { extractShoppingIntent } from "../lib/shopping-ai-provider";

const vide = ShoppingIntentSchema.parse({});
const offre = (id: string, title: string, prix = 1800): ShoppingCandidate => ({
  id, slug: id, title, description: "", priceHtg: prix, kind: KIND_PHYSICAL,
  sellerId: "boutique", ratingAverage: null, ratingCount: 0, available: true,
});

test("la spécialité reste dans le besoin, avec ou sans commune", () => {
  for (const [phrase, query, location] of [
    ["Je cherche une formation en IA à moins de 100 HTG.", "formation en IA", ""],
    ["Une formation en intelligence artificielle à Delmas à moins de 100 HTG.", "formation en intelligence artificielle", "Delmas"],
    ["Mwen bezwen yon fòmasyon nan IA anba 100 goud", "fòmasyon nan IA", ""],
    ["I need a course in AI under 100 HTG", "course in AI", ""],
    ["Busco un curso en IA en Delmas por menos de 100 HTG.", "curso en IA", "Delmas"],
    ["Une formation en informatique à moins de 100 HTG", "formation en informatique", ""],
  ]) {
    const { intent, alerte } = lirePhraseAchat(phrase, vide);
    assert.equal(alerte, undefined, phrase);
    assert.deepEqual(intent, { ...vide, query, location, budgetHtg: 99 }, phrase);
    assert.equal(nextShoppingQuestion(intent), null);
  }
});

test("un sigle d’intelligence artificielle ne correspond pas à une syllabe", () => {
  const choix = rankShoppingCandidates([
    offre("hors-sujet", "Chocolat artisanal de Jacmel, spécial"),
    offre("formation", "Formation en IA"),
  ], { ...vide, query: "IA", budgetHtg: 2000 });
  assert.deepEqual(choix.map(p => p.id), ["formation"]);
});

test("une commune reconnue après la spécialité reste modifiable", () => {
  const communes = ["Delmas", "Cap-Haïtien"];
  const { intent } = lirePhraseAchat("Je cherche une formation en bureautique à Delmas, 100 HTG.", vide, communes);
  assert.deepEqual(intent, { ...vide, query: "formation en bureautique", budgetHtg: 100, location: "Delmas" });
  const suite = lirePhraseAchat("à Cap-Haïtien", intent, communes);
  assert.deepEqual(suite.intent, { ...intent, location: "Cap-Haïtien" });
});

test("chaque exemple affiché remplit les quatre critères sur l’appareil", () => {
  for (const [lang, query] of [["fr", "gâteau"], ["ht", "gato"], ["en", "cake"], ["es", "pastel"]] as const) {
    const { intent, alerte } = lirePhraseAchat(SHOPPING_COPY[lang].example, vide);
    assert.equal(alerte, undefined);
    assert.deepEqual(intent, { ...vide, query, occasion: "birthday", location: "Delmas", budgetHtg: 2500 });
    assert.equal(nextShoppingQuestion(intent), null);
  }
});

test("la rentrée est comprise dans les quatre langues, sans déduire une commune du vendeur", () => {
  for (const phrase of [
    "Un sac à dos pour la rentrée à Delmas, 2500 HTG",
    "Mwen bezwen yon sak pou rantre lekòl nan Delmas, 2500 goud",
    "I need a bag for back to school in Delmas, 2500 HTG",
    "Busco una mochila para la vuelta a clases en Delmas, 2500 HTG",
  ]) {
    const { intent } = lirePhraseAchat(phrase, vide);
    assert.equal(intent.occasion, "school");
    assert.equal(intent.location, "Delmas");
    assert.equal(intent.budgetHtg, 2500);
  }
});

test("le modèle, l’usage et la localité restent distincts, y compris quand la localité est ambiguë", () => {
  const { intent } = lirePhraseAchat("Je cherche un filtre à huile pour Toyota Corolla à Delmas, 2 000 HTG", vide);
  assert.deepEqual(intent, { ...vide, query: "filtre à huile", location: "Delmas", need: "Toyota Corolla", budgetHtg: 2000 });
  const suite = lirePhraseAchat("à Okap ou Limbé", intent);
  assert.deepEqual(suite.intent, { ...intent, location: "Okap ou Limbé" });
  assert.equal(lirePhraseAchat("mariage ou anniversaire", intent).alerte, "ambiguous");
  const conflit = lirePhraseAchat("à Okap ou à Limbé", intent);
  assert.equal(conflit.alerte, "localiteInconnue");
  assert.equal(conflit.intent.location, "");
  assert.throws(() => ShoppingIntentSchema.parse({ ...intent, occasion: "inconnue" }));
});

test("le budget doit être explicite, entier et unique, y compris pour zéro", () => {
  const premiere = lirePhraseAchat("Mwen bezwen yon telefòn Samsung ki pa depase 20 000 goud.", vide).intent;
  assert.equal(premiere.query, "telefòn Samsung");
  assert.equal(premiere.budgetHtg, 20000);
  const modele = lirePhraseAchat("Samsung A15 à Delmas 33", vide).intent;
  assert.equal(modele.budgetHtg, null);
  assert.equal(lirePhraseAchat("0", modele).intent.budgetHtg, 0);
  assert.equal(lirePhraseAchat("HTG 2 500", modele).intent.budgetHtg, 2500);
  for (const phrase of ["moins de 2500 HTG", "anba 2500 goud", "under 2500 HTG", "menos de 2500 HTG"]) {
    assert.equal(lirePhraseAchat(phrase, modele).intent.budgetHtg, 2499);
  }
  assert.equal(lirePhraseAchat("moins de 0 HTG", modele).alerte, "amount");
  for (const phrase of ["500 USD", "200 dòla", "200 dólares", "50 €", "2000 HTG ou 25 USD"]) {
    assert.equal(lirePhraseAchat(phrase, premiere).alerte, "currency");
    assert.equal(lirePhraseAchat(phrase, premiere).intent.budgetHtg, null);
  }
  for (const phrase of ["-500 HTG", "1.75 HTG", "3500 HTG ou 500 HTG", "2147483648 HTG", "20 00 HTG"]) {
    assert.equal(lirePhraseAchat(phrase, premiere).alerte, "amount", phrase);
    assert.equal(lirePhraseAchat(phrase, premiere).intent.budgetHtg, null);
  }
});

test("l’occasion départage les fiches sans inventer d’offre, de stock, de zone ou de remise", () => {
  const intent = lirePhraseAchat(SHOPPING_COPY.ht.example, vide).intent;
  const produits = [
    offre("simple", "Gâteau chocolat", 1000),
    offre("occasion", "Gâteau d’anniversaire"),
    offre("cher", "Gâteau d’anniversaire", 2501),
    offre("autre", "Décoration d’anniversaire", 1500),
    { ...offre("absent", "Gâteau d’anniversaire"), available: false },
  ];
  assert.ok(termesAssistant("gato").includes("gâteau"));
  const choix = rankShoppingCandidates(produits, intent);
  assert.deepEqual(choix.map((p) => p.id), ["occasion", "simple"]);
  assert.ok(choix[0].matchedTerms.includes("anniversaire"));
  assert.equal(choix[0].proximite, null);
  assert.equal(choix[0].dessert, false);
  assert.deepEqual(rankShoppingCandidates(produits, { ...intent, budgetHtg: 500 }), []);
  assert.deepEqual(rankShoppingCandidates(produits, intent, "autre-boutique"), []);
  assert.deepEqual(rankShoppingCandidates(produits, { ...intent, kind: KIND_SERVICE }), []);
  assert.equal(termesAssistant("un deux trois quatre cinq six sept huit neuf dix onze").length, 8);
});

test("la lecture locale protège les coordonnées et borne les suggestions du modèle", () => {
  const donnees = { ...vide, query: "gâteau", location: "Delmas", budgetHtg: 2500, need: "cadeau" };
  for (const phrase of ["me joindre à test@example.org", "WhatsApp +509 0000 0000", "https://example.org"]) {
    assert.equal(lirePhraseAchat(phrase, donnees).alerte, "sensitive");
  }
  const suggestion = { ...donnees, location: "Okap", budgetHtg: 30000, occasion: "school" as const };
  const resultat = bornerExtraction(donnees, "pour un anniversaire", suggestion);
  assert.equal(resultat.location, "Delmas");
  assert.equal(resultat.budgetHtg, 2500);
  assert.equal(resultat.occasion, "birthday");
  assert.equal(bornerExtraction(donnees, "20 dollars", suggestion).budgetHtg, null);
  assert.equal(bornerExtraction(donnees, "à Limbé, 1000 HTG", suggestion).location, "Limbé");
});

test("le modèle simulé ne reçoit jamais le lieu prérempli", async () => {
  const avant = process.env.OPENAI_API_KEY;
  process.env.OPENAI_API_KEY = "test-sans-reseau";
  try {
    const capture: typeof fetch = async (_input, init) => {
      assert.ok(!String(init?.body).includes("LieuDuCookie"));
      return Response.json({ choices: [{ message: { content: JSON.stringify(vide) } }] });
    };
    await extractShoppingIntent({ ...vide, location: "LieuDuCookie" }, "gâteau", capture);
  } finally {
    if (avant === undefined) delete process.env.OPENAI_API_KEY;
    else process.env.OPENAI_API_KEY = avant;
  }
});
