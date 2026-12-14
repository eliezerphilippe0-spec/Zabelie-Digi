import { expect, test } from "@playwright/test";

// Le serveur physique fournit une seule offre avec une photo et un prix réel
// dans cette simulation. Mesurer après le chargement des polices, y compris
// en présence de la barre fixe, pour ne pas valider un prix recouvert.
for (const [lang, width] of [["fr", 360], ["ht", 390], ["en", 320], ["es", 412]] as const) {
  test(`vitrine ${lang} à ${width} px : offre et prix accessibles sans défilement`, async ({ page, context, baseURL }) => {
    await context.addCookies([
      { name: "zabelie_lang", value: lang, url: baseURL! },
      { name: "zab_theme", value: lang === "ht" ? "dark" : "light", url: baseURL! },
    ]);
    await page.setViewportSize({ width, height: 800 });
    for (const path of ["/", "/catalogue", "/decouvertes"]) {
      await page.goto(path);
      await expect(page.locator("html")).toHaveAttribute("lang", lang);
      await expect(page.locator("main h1")).toHaveCount(1);
      const offre = page.locator('main [data-product-card="single"]').first();
      const photo = offre.locator("img");
      const prix = offre.locator(".prix");
      await expect(offre).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      await expect(photo).toBeInViewport();
      await expect(prix).toBeInViewport({ ratio: 1 });
      const fin = await prix.evaluate(el => el.getBoundingClientRect().bottom);
      const barre = await page.locator(".barre-nav").evaluate(el => el.getBoundingClientRect().top);
      expect(fin, `prix masqué sur ${path}`).toBeLessThan(barre);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      if (path === "/") {
        await expect(page.locator(".home-intent button")).toHaveCount(2);
        await expect(page.locator(".home-destination a.bouton")).toHaveAttribute("href", "/catalogue");
        expect(await photo.evaluate(el => el.getBoundingClientRect().top)).toBeLessThan(470);
      }
      if (path === "/decouvertes") {
        await expect(page.locator('button[aria-controls="idees"][aria-expanded="false"]')).toBeVisible();
        await expect(page.locator("main #idees")).toBeEmpty();
      }
    }
  });
}
