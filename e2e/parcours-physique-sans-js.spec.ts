import { expect, test } from "@playwright/test";

test.describe("Accueil sans JavaScript", () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 360, height: 800 } });

  for (const [route, lang, titre] of [
    ["/", "fr", "Les offres des vendeurs haïtiens"],
    ["/fr", "fr", "Les offres des vendeurs haïtiens"],
    ["/ht", "ht", "Òf vandè ayisyen yo"],
  ] as const) {
    test(`${route} affiche le titre, la recherche et l’offre dans le document initial`, async ({ page }) => {
      const response = await page.goto(route, { waitUntil: "load" });
      expect(response?.status()).toBe(200);
      await expect(page.locator("html")).toHaveAttribute("lang", lang);
      // Un texte dans un fragment React masqué ne suffit pas.
      await expect(page.getByRole("heading", { level: 1, name: titre })).toBeVisible();
      await expect(page.locator("main#main")).toBeVisible();
      const champ = page.locator('form[role="search"] input[name="q"]');
      await expect(champ).toBeEditable();
      await expect(page.locator(".home-intent")).toBeHidden();
      await expect(page.locator(".home-destination-actions a")).toBeVisible();
      const offre = page.locator('[data-home-selection] a[href="/produit/filtre-huile-corolla"]');
      await expect(offre).toBeVisible();
      await expect(offre.locator(".prix")).toBeInViewport({ ratio: 1 });
      await expect(page.locator('[aria-busy="true"]')).toHaveCount(0);
    });
  }

  test("la recherche native ouvre un catalogue lisible et une fiche consultable", async ({ page }) => {
    await page.goto("/");
    const recherche = page.locator('form[role="search"]');
    await recherche.locator('input[name="q"]').fill("Corolla");
    await recherche.locator('button[type="submit"]').click();
    await expect(page).toHaveURL(/\/catalogue\?.*\bq=Corolla\b/);
    await expect(page.locator("main h1")).toBeVisible();
    const offre = page.locator('main a[href="/produit/filtre-huile-corolla"]').first();
    await expect(offre).toBeVisible();
    await offre.click();
    await expect(page).toHaveURL(/\/produit\/filtre-huile-corolla$/);
    await expect(page.locator("main h1")).toContainText("Corolla");
    await expect(page.locator("main h1")).toBeVisible();
  });

  test("la boutique publique montre son titre sans écran d’attente", async ({ page }) => {
    await page.goto("/boutik/atelye-lakay");
    await expect(page.locator("main h1#boutique-title")).toBeVisible();
  });
});
