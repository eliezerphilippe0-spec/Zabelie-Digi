import { test } from "node:test";
import assert from "node:assert/strict";
import { clausesRecherche, variantesRecherche } from "../lib/recherche-synonymes";
import { suggerer, type Apercu } from "../lib/decouvertes";
import { KIND_SERVICE } from "../lib/product-kind";
import { annonceLocale, lienCatalogueValide, lireRetour, lireRecherche, rechercheEnregistrable, DUREE_ALERTE } from "../lib/recherches-catalogue";

test("Le sigle et le nom complet trouvent la même offre dans quatre langues", () => {
  const offre: Apercu = {
    slug: "atelier", title: "Formation en IA", creator: "Bebeto", href: "/produit/atelier",
    category: "Éducation", priceHTG: 5, kind: KIND_SERVICE,
  };
  const autre = { ...offre, slug: "social", title: "Marketing social et maison" };
  for (const q of ["intelligence artificielle", "IA", "AI", "entèlijans atifisyèl", "artificial intelligence", "inteligencia artificial"]) {
    const clauses = clausesRecherche(q);
    assert.ok(clauses.includes("title.imatch.\\yia\\y"));
    assert.ok(clauses.includes("description.ilike.%intelligence artificielle%"));
    assert.ok(!clauses.some(c => /\.ilike\.%(ia|ai)%$/i.test(c)), "aucune sous-chaîne courte");
    assert.deepEqual(suggerer(q, [autre, offre]), [offre]);
  }
  assert.ok(variantesRecherche("formation en intelligence artificielle").includes("formation en IA"));
  assert.ok(variantesRecherche("fòmasyon an IA").includes("formation en IA"));
  assert.ok(!clausesRecherche("ia.*").some(c => c.includes(".imatch.")));
});

test("Retour limité au catalogue, à la bonne fiche et à une durée courte", () => {
  const href = "/ht/catalogue?univers=services&q=IA&max=100&tri=prix-croissant&page=2";
  const maintenant = Date.now();
  const contenu = JSON.stringify({ href, slug: "atelier", y: 710, date: maintenant });
  assert.equal(lienCatalogueValide(href), href);
  assert.equal(lireRetour(contenu, "atelier", maintenant)?.y, 710);
  assert.equal(lireRetour(contenu, "autre", maintenant), null);
  assert.equal(lireRetour(contenu, "atelier", maintenant + 3_600_000), null);
  for (const url of ["https://example.org/catalogue", "//example.org", "/catalogue/../admin", "/catalogue?next=x", "javascript:alert(1)", "/fr/catalogue#test"]) {
    assert.equal(lienCatalogueValide(url), null);
  }
});

test("Une alerte locale ne garde que les filtres publics et expire après 30 jours", () => {
  const href = "/catalogue?univers=objets&q=t%C3%A9l%C3%A9phone&zd=00000000-0000-0000-0000-000000000001&zk=00000000-0000-0000-0000-000000000002&max=5000";
  const maintenant = Date.now();
  const alerte = JSON.stringify({ href, date: maintenant });
  assert.equal(lireRecherche(alerte, maintenant)?.href, href);
  assert.equal(lireRecherche(alerte, maintenant + DUREE_ALERTE), null);
  assert.equal(lireRecherche(alerte, maintenant - 1), null);
  for (const corrompu of [null, "{", "[]", JSON.stringify({ href: "//evil.org", date: maintenant })]) {
    assert.equal(lireRecherche(corrompu, maintenant), null);
  }
  for (const lien of ["/catalogue", "/catalogue?q=abc%40mail.com", "/catalogue?q=509-3214-9876", "/catalogue?q=test&page=2", "/catalogue?zd=foo", "/catalogue?q=test&min=32&max=10"]) {
    assert.equal(rechercheEnregistrable(lien), false);
  }
  assert.ok(rechercheEnregistrable("/catalogue?univers=objets"));
});

test("Avis local facultatif, réservé à une nouveauté par période de 24 heures", () => {
  const date = 1_800_000_000_000;
  const jour = 86_400_000;
  const recherche = { href: "/catalogue?q=studio", date };
  assert.equal(annonceLocale(recherche, "nouvelle-offre", date), null);
  const activation = { ...recherche, notification: { dernier: null, annonces: ["deja-vue"] } };
  assert.equal(annonceLocale(activation, "deja-vue", date), null);
  const premier = annonceLocale(activation, "nouvelle-offre", date)!;
  assert.deepEqual(lireRecherche(JSON.stringify(premier), date), premier);
  assert.equal(annonceLocale(premier, "autre", date + jour - 1), null);
  assert.equal(annonceLocale(premier, "nouvelle-offre", date + jour), null);
  const suivant = annonceLocale(premier, "autre", date + jour)!;
  assert.ok(suivant);
  assert.equal(annonceLocale(suivant, "nouvelle-offre", date + 2 * jour), null);
  assert.equal(annonceLocale(suivant, "offre-tardive", date + DUREE_ALERTE), null);
  assert.deepEqual(lireRecherche(JSON.stringify({ ...recherche, notification: { dernier: null, annonces: [{}] } }), date), recherche);
});
