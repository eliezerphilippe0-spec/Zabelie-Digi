import { test, expect } from "@playwright/test";
import { reputationLibelles } from "../lib/reputation-libelles";
import { SEUIL_NOTE_AFFICHEE } from "../lib/note-affichee";

test("depuis la fiche mobile, consulter les deux adresses publiques sans inventer de note", async ({ page }) => {
  const texte = reputationLibelles.fr;
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/produit/filtre-huile-corolla");
  const vendeur = page.getByRole("link", { name: texte.consulter, exact: true });
  await expect(vendeur).toHaveAttribute("href", "/createur/22222222-2222-2222-2222-222222222222#avis-boutique");
  await vendeur.click();
  await expect(page).toHaveURL(/\/createur\/[^/]+#avis-boutique$/);
  const signal = page.locator("#avis-boutique");
  await expect(signal).toBeInViewport();
  await expect(signal.getByRole("heading", { name: texte.boutique })).toBeVisible();
  await expect(signal.locator("progress")).toHaveCount(0);
  await page.goto("/boutik/atelye-lakay");
  const lien = page.getByRole("link", { name: texte.consulter, exact: true });
  await lien.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/boutik\/atelye-lakay#avis-boutique$/);
  await expect(signal).toBeInViewport();
  await expect(signal).toContainText(texte.seuil.replace("{n}", String(SEUIL_NOTE_AFFICHEE)));
  await expect(signal.locator("progress")).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
