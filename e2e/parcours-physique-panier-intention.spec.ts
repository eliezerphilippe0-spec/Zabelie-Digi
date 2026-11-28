import { test, expect, type Page } from "@playwright/test";
import { t } from "../lib/i18n";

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

test("intention : clic sans compte → connexion → retour connecté, l'article est ajouté une seule fois", async ({ page }) => {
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
