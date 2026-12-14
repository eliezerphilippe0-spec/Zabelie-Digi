import { test, expect, type Page } from "@playwright/test";
import { t } from "../lib/i18n";
import { CLE_PANIER_VISITEUR } from "../lib/panier-visiteur";
import { CLE_PANIER_APPAREIL } from "../lib/panier-visiteur-memoire";
import { formatHTG } from "../lib/sample-data";

/**
 * « AJOUTER AU PANIER » SANS COMPTE — l'intention survit à la connexion.
 *
 * Constat sur zabelie.com : un visiteur non connecté clique, se connecte,
 * revient sur la fiche, et l'article n'est pas dans son panier. Ici, le
 * parcours réel dans un navigateur : la fiche est rendue par le serveur avec
 * le faux Supabase (`e2e/fixtures/stub-supabase.mjs`), qui dit si le visiteur
 * est connecté. `/api/panier` est intercepté : on compte les ajouts, aucune
 * base n'est écrite.
 *
 * La connexion elle-même n'est pas jouée (ce projet ne peut pas exercer le
 * client Supabase, voir `playwright.config.ts`) : on pose le cookie de session
 * comme `parcours-physique-essayage.spec.ts`, puis on revient sur la fiche.
 */

const ROBE_ID = "e55a1000-0000-4000-8000-0000000000a1";
const ROBE = "/produit/wob-lakay-test";
const CLE = "zabelie:intention-panier";

async function connecte(page: Page) {
  const session = {
    access_token: "panier-intention-test",
    refresh_token: "rafraichissement-de-test",
    token_type: "bearer",
    expires_in: 3600,
    expires_at: 4102444800,
    user: { id: "e55a1000-0000-4000-8000-00000000c0de", aud: "authenticated", role: "authenticated", email: "achte@example.ht", app_metadata: {}, user_metadata: {}, created_at: "2026-01-01T00:00:00Z" },
  };
  await page.context().addCookies([
    { name: "sb-127-auth-token", value: "base64-" + Buffer.from(JSON.stringify(session), "utf8").toString("base64url"), domain: "127.0.0.1", path: "/" },
  ]);
}

/** Intercepte `/api/panier` : 401 tant que `connecte` est faux, 200 ensuite. */
async function panier(page: Page, etat: { connecte: boolean }) {
  const ajouts: unknown[] = [];
  await page.route("**/api/panier", async (r) => {
    if (r.request().method() !== "POST") return r.continue();
    if (!etat.connecte) return r.fulfill({ status: 401, contentType: "application/json", body: JSON.stringify({ error: "auth" }) });
    ajouts.push(r.request().postDataJSON());
    return r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ok: true }) });
  });
  return ajouts;
}

// Navigation privée ou quota insuffisant pour le panier. L'intention de
// secours, plus légère, doit survivre à cette seule écriture refusée.
async function bloquerPanierLocal(page: Page) {
  await page.addInitScript((cle) => {
    const ecrire = Storage.prototype.setItem;
    Storage.prototype.setItem = function (nom, contenu) {
      if (nom === cle) throw new DOMException("Quota", "QuotaExceededError");
      ecrire.call(this, nom, contenu);
    };
  }, CLE_PANIER_VISITEUR);
}

test("intention : clic sans compte → connexion → retour connecté, l'article est ajouté une seule fois", async ({ page }) => {
  await bloquerPanierLocal(page);
  const etat = { connecte: false };
  const ajouts = await panier(page, etat);

  await page.goto(ROBE);
  await page.getByRole("button", { name: t("fr", "cart.add"), exact: true }).click();
  await expect(page).toHaveURL(/\/connexion\?next=%2Fproduit%2Fwob-lakay-test$/);
  const notee = await page.evaluate((cle) => JSON.parse(sessionStorage.getItem(cle) ?? "null"), CLE);
  expect(notee?.productId).toBe(ROBE_ID);

  await connecte(page);
  etat.connecte = true;
  await page.goto(ROBE);
  await expect(page.getByText(t("fr", "cart.added"))).toBeVisible();
  expect(ajouts).toEqual([{ productId: ROBE_ID }]);
  expect(await page.evaluate((cle) => sessionStorage.getItem(cle), CLE)).toBeNull();

  // Usage unique : un rechargement ne rajoute rien.
  await page.reload();
  await expect(page.getByRole("button", { name: t("fr", "cart.add"), exact: true })).toBeVisible();
  await page.waitForTimeout(500);
  expect(ajouts).toHaveLength(1);
});

test("intention : revenu SANS compte (connexion abandonnée), rien ne part et aucune boucle de redirection", async ({ page }) => {
  await bloquerPanierLocal(page);
  const etat = { connecte: false };
  let appels = 0;
  page.on("request", (r) => { if (r.method() === "POST" && new URL(r.url()).pathname === "/api/panier") appels++; });
  await panier(page, etat);

  await page.goto(ROBE);
  await page.getByRole("button", { name: t("fr", "cart.add"), exact: true }).click();
  await expect(page).toHaveURL(/\/connexion\?/);
  expect(appels).toBe(1);

  await page.goto(ROBE);
  await expect(page.getByRole("button", { name: t("fr", "cart.add"), exact: true })).toBeVisible();
  await page.waitForTimeout(500);
  expect(new URL(page.url()).pathname).toBe(ROBE);
  expect(appels, "aucun appel au retour non connecté").toBe(1);
});

test("intention : connecté SANS clic préalable (lien direct ou forgé), aucun ajout", async ({ page }) => {
  const ajouts = await panier(page, { connecte: true });
  await connecte(page);
  await page.goto(`${ROBE}?ajouter=${ROBE_ID}&productId=${ROBE_ID}`);
  await expect(page.getByRole("button", { name: t("fr", "cart.add"), exact: true })).toBeVisible();
  await page.waitForTimeout(500);
  expect(ajouts).toEqual([]);
});

const FILTRE = "/produit/filtre-huile-corolla";
const FILTRE_ID = "44444444-4444-4444-4444-444444444444";
const contenuLocal = (page: Page) => page.evaluate((cle) => sessionStorage.getItem(cle), CLE_PANIER_VISITEUR);

test("panier visiteur : ajout local, compteur mobile, rechargement et retrait sans inscription", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  const ecritures = await panier(page, { connecte: true });
  await page.goto(FILTRE);
  await page.getByRole("button", { name: t("fr", "cart.add"), exact: true }).click();
  await expect(page.getByText(t("fr", "cart.added"), { exact: true })).toBeVisible();
  await expect(page.locator(".barre-nav-compteur")).toHaveText("1");
  expect(await contenuLocal(page)).toBe(JSON.stringify([FILTRE_ID]));
  await page.getByRole("link", { name: t("fr", "cart.see"), exact: true }).click();
  await expect(page).toHaveURL(/\/panier$/);
  await expect(page.locator("main a[href='" + FILTRE + "']")).toBeVisible();
  await page.reload();
  await expect(page.locator("main a[href='" + FILTRE + "']")).toHaveText("Filtre à huile Corolla");
  await page.getByRole("button", { name: /Retirer Filtre/ }).click();
  await expect(page.locator(".barre-nav-compteur")).toHaveCount(0);
  expect(await contenuLocal(page)).toBeNull();
  expect(ecritures).toEqual([]);
});

test("panier visiteur : sous-total à jour, partage volontaire dans le navigateur et effacement partout", async ({ page, context }) => {
  const ecritures = await panier(page, { connecte: true });
  await page.goto(FILTRE);
  await page.getByRole("button", { name: t("fr", "cart.add"), exact: true }).click();
  await page.getByRole("link", { name: t("fr", "cart.see"), exact: true }).click();
  await expect(page.getByText("Sous-total indicatif · 1 article")).toBeVisible();
  await expect(page.locator("main .prix")).toHaveText([formatHTG(1500), formatHTG(1500)]);
  const autre = await context.newPage();
  await autre.goto("/panier");
  await expect(autre.getByText(/Ajoutez des articles sans compte/)).toBeVisible();
  expect(await autre.evaluate(k => localStorage.getItem(k), CLE_PANIER_APPAREIL)).toBeNull();
  await page.getByRole("button", { name: /Garder ce panier 7 jours/ }).click();
  await expect(autre.locator("main a[href='" + FILTRE + "']")).toBeVisible();
  expect(await contenuLocal(page)).toBeNull();
  await autre.reload();
  await expect(autre.getByText("Sous-total indicatif · 1 article")).toBeVisible();
  await autre.getByRole("button", { name: "Effacer le panier invité" }).click();
  await expect(page.getByText(/Ajoutez des articles sans compte/)).toBeVisible();
  expect(await page.evaluate(k => localStorage.getItem(k), CLE_PANIER_APPAREIL)).toBeNull();
  expect(ecritures).toEqual([]);
  await autre.close();
});

test("panier visiteur : confirmer après connexion, conserver en cas de panne, réessayer sans doublon", async ({ page }) => {
  const requetes: unknown[] = [];
  await page.route("**/api/panier", async route => {
    requetes.push(route.request().postDataJSON());
    if (requetes.length === 1) return route.abort("failed");
    return route.fulfill({ json: { ok: true } });
  });
  await page.goto(FILTRE);
  await page.getByRole("button", { name: t("fr", "cart.add"), exact: true }).click();
  await expect(page.getByText(t("fr", "cart.added"), { exact: true })).toBeVisible();
  await connecte(page);
  await page.goto("/panier");
  const importer = page.getByRole("button", { name: /Ajouter les offres disponibles/ });
  await expect(importer).toBeVisible();
  expect(requetes).toEqual([]);
  await importer.click();
  await expect(page.getByText(/Certains articles restent/)).toBeVisible();
  expect(await contenuLocal(page)).toBe(JSON.stringify([FILTRE_ID]));
  await importer.click();
  await expect.poll(() => contenuLocal(page)).toBeNull();
  await page.reload();
  await expect(importer).toHaveCount(0);
  expect(requetes).toEqual(Array(2).fill({ productId: FILTRE_ID, compteAttendu: "11111111-1111-1111-1111-111111111111" }));
});
