import { test, expect } from "@playwright/test";
import { decouverteCopy } from "../lib/decouvertes-copy";
import { OFFLINE_KEY } from "../lib/marketplace-offline";

const c = decouverteCopy("fr");
test("suggestions de produits au clavier et fermeture par Échap", async ({ page }) => {
  await page.setViewportSize({width:360, height:800});
  await page.goto("/", {waitUntil:"networkidle"});
  const champ = page.locator("header input[name=q]");
  const nav = page.getByRole("navigation", {name:c.search});
  await champ.fill("lightroom");
  await expect(nav.getByRole("link").first()).toHaveAttribute("href", "/produit/pack-presets-lightroom-afro");
  await expect(nav.locator(".prix").first()).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(nav).toHaveCount(0);
  await champ.fill("presets");
  await nav.getByRole("link").first().focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/produit\/pack-presets-lightroom-afro$/);
});

test("les visites sont utilisées sur demande et les anciennes offres ne sont pas répétées", async ({page}) => {
  await page.setViewportSize({width:360, height:800});
  await page.goto("/produit/pack-presets-lightroom-afro", {waitUntil:"networkidle"});
  await expect.poll(() => page.evaluate(k=>localStorage.getItem(k),OFFLINE_KEY)).toContain("pack-presets-lightroom-afro");
  await page.goto("/decouvertes", {waitUntil:"networkidle"});
  await expect(page.locator("#idees a")).toHaveCount(0);
  await page.getByRole("button",{name:c.action}).click();
  await expect(page.locator("#idees a").first()).toBeVisible();
  await expect(page.locator("#idees a[href*=lightroom]")).toHaveCount(0);
  await page.getByRole("button",{name:c.stop}).click();
  await expect(page.locator("#idees a")).toHaveCount(0);
  for(const vue of ["saison","tendances","promos"]){
    await page.goto("/decouvertes?vue="+vue);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    if(vue==="tendances") await expect(page.getByText(c.noTrend)).toBeVisible();
    if(vue==="promos") await expect(page.getByText(c.noPromo)).toBeVisible();
  }
});
