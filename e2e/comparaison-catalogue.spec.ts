import { test, expect } from "@playwright/test";

test.beforeEach(async ({ context, baseURL }) => {
  await context.addCookies([{ name: "zabelie_lang", value: "fr", url: baseURL! }]);
});

test("sur téléphone, comparer deux puis trois offres sans perdre la liste", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/catalogue?tri=prix-croissant", { waitUntil: "networkidle" });
  const fiches = page.locator('main a[href^="/produit/"]');
  const liens = await fiches.evaluateAll((elements) => elements.slice(0, 3).map((a) => a.getAttribute("href")));
  const prix = (await fiches.locator(".prix").allTextContents()).slice(0, 3);
  const choix = page.locator("main button[aria-pressed]").filter({ hasText: "Comparer" });
  const comparer = page.getByRole("button", { name: "Comparer", exact: true });
  const dialogue = page.getByRole("dialog", { name: "Comparer les offres" });
  await choix.nth(1).click();
  await expect(comparer).toHaveCount(0);
  await choix.nth(0).click();
  await expect(comparer).toBeInViewport();
  await comparer.click();
  await expect(dialogue.getByRole("columnheader")).toHaveCount(2);
  await expect(dialogue.locator(".prix")).toHaveText([prix[1], prix[0]]);
  await page.keyboard.press("Escape");
  await expect(dialogue).not.toBeVisible();
  await expect(comparer).toBeFocused();
  await choix.nth(2).click();
  await expect(choix.nth(3)).toBeDisabled();
  await comparer.click();
  await expect(dialogue.getByRole("columnheader")).toHaveCount(3);
  expect(await dialogue.locator("a").evaluateAll((elements) => elements.map((a) => a.getAttribute("href")))).toEqual([liens[1], liens[0], liens[2]]);
  expect(await dialogue.evaluate((e) => e.scrollWidth <= e.clientWidth)).toBe(true);
  await dialogue.getByRole("button", { name: "Fermer" }).click();
  await choix.nth(0).click();
  await expect(choix.nth(3)).toBeEnabled();
  await page.locator("main").getByRole("button", { name: "Effacer", exact: true }).click();
  await expect(choix.first()).toHaveAttribute("aria-pressed", "false");
  await expect(comparer).toHaveCount(0);
  await expect(page).toHaveURL(/catalogue\?tri=prix-croissant$/);
});

test("une offre seule et le catalogue vide n’affichent aucun sélecteur de comparaison", async ({ page }) => {
  await page.goto("/catalogue?q=Lightroom");
  await expect(page.locator('main a[href^="/produit/"]')).toHaveCount(1);
  await expect(page.locator("main button[aria-pressed]")).toHaveCount(0);
  await page.goto("/catalogue?max=0");
  await expect(page.locator('main a[href^="/produit/"]')).toHaveCount(0);
  await expect(page.locator("main button[aria-pressed]")).toHaveCount(0);
});

test("le lien vers les filtres ouvre le panneau et retirer un prix préserve la recherche", async ({ page }) => {
  await page.goto("/catalogue?univers=numerique&q=Lightroom&max=2500&tri=ventes#filtres-catalogue");
  await expect(page.locator('main input[name="max"]')).toBeVisible();
  await page.getByRole("link", { name: /Retirer le filtre.*≤/ }).click();
  await expect(page).toHaveURL(/catalogue\?univers=numerique&q=Lightroom&tri=ventes$/);
  await expect(page.locator('main a[href^="/produit/"]')).toHaveCount(1);
});
