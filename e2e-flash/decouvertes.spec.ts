import { expect, test } from "@playwright/test";
import { decouverteCopy } from "../lib/decouvertes-copy";

test("promotion active et tendance mesurée sans divulguer les acheteurs", async ({ page }) => {
  const c = decouverteCopy("fr");
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/decouvertes?vue=promos");
  await expect(page.getByRole("region", { name: "Ventes flash" })).toContainText("1 050 HTG");
  await page.getByRole("link", { name: c.rising, exact: true }).click();
  await expect(page.getByText(c.trend)).toBeVisible();
  await expect(page.getByRole("heading", { name: "Filtre à huile Corolla" })).toBeVisible();
  expect(await page.content()).not.toContain("visiteur-test-");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("les cinq avis de la boutique se répartissent en notes et deux réponses", async ({ page }) => {
  await page.goto("/createur/22222222-2222-2222-2222-222222222222#avis-boutique");
  const reputation = page.locator("#avis-boutique");
  await expect(reputation.locator("progress")).toHaveCount(5);
  await expect(reputation).toContainText("2 / 5");
  await expect(reputation.getByRole("link").first()).toHaveAttribute("href", "/produit/filtre-huile-corolla#avis-produit");
});

test("la conversion du vendeur distingue les cinq confirmations des huit commandes", async ({page, context, baseURL}) => {
  const session = {
    access_token: "vendeur-preparation", refresh_token: "session-fictive", token_type: "bearer",
    expires_at: 4102444800, expires_in: 3600,
    user: { id: "22222222-2222-2222-2222-222222222222", aud: "authenticated", role: "authenticated" },
  };
  await context.addCookies([{ name: "sb-127-auth-token", url: baseURL!,
    value: "base64-" + Buffer.from(JSON.stringify(session)).toString("base64url") }]);
  await page.goto("/tableau-de-bord/boutique");
  const mesure = page.getByRole("region", { name: decouverteCopy("fr").conversion });
  await expect(mesure).toContainText("62,5 %");
  await expect(mesure).toContainText("5 / 8");
  await expect(page.getByText("Commandes payées sur 30 jours", {exact: true}).locator("..").locator("dd")).toHaveText("5");
  expect(await page.content()).not.toContain("visiteur-test-");
});

test("une commune reconnue situe l’offre sans garantir la livraison", async ({page}) => {
  await page.goto("/assistant", {waitUntil: "networkidle"});
  await page.locator("#shopping-message").fill("Je cherche un filtre pour ma Toyota Corolla à Delmas, 2 000 HTG maximum.");
  await page.getByRole("button", { name: "Remplir mes critères" }).click();
  await page.getByRole("button", { name: "Comparer les offres", exact: true }).click();
  await expect(page.locator("main article")).toContainText("Dans votre commune");
  await expect(page.locator("main")).toContainText("Delmas");
});
