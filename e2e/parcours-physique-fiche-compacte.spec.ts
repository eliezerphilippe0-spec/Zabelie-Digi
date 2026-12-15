import { expect, test } from "@playwright/test";

const service = "formation-en-ia-4fcvl";
const article = "filtre-huile-corolla";

for (const [slug, width, height] of [
  [service, 320, 568],
  [service, 320, 720],
  [service, 360, 640],
  [service, 375, 667],
  [service, 412, 732],
  [service, 568, 320],
  [service, 844, 390],
  [service, 390, 844],
  [service, 768, 900],
  [service, 1440, 900],
  [article, 320, 568],
  [article, 320, 720],
  [article, 375, 667],
  [article, 768, 900],
] as const) {
  test(`${slug} à ${width} × ${height} px, prix et panier entièrement visibles dès l’ouverture`, async ({ page, context, baseURL }) => {
    await context.addCookies([{ name: "zabelie_lang", value: "fr", url: baseURL! }]);
    await page.setViewportSize({ width, height });
    await page.goto(`/produit/${slug}`, { waitUntil: "networkidle" });
    const prix = page.locator("main [data-zone-prix] .prix");
    const panier = page.getByRole("button", { name: "Ajouter au panier", exact: true });
    await expect(prix).toContainText("HTG");
    await expect(panier).toBeEnabled();
    await page.evaluate(() => document.fonts.ready);

    // Le navigateur peut déclarer une cible dans la fenêtre même quand une
    // barre fixe la recouvre. Aucun clic ni focus ne doit la faire défiler.
    for (const cible of [prix, panier]) {
      await expect(cible).toBeInViewport({ ratio: 1 });
      const mesure = await cible.evaluate(el => {
        const { left, top, width, height, bottom } = el.getBoundingClientRect();
        const obstacles = [top + 1, top + height / 2, bottom - 1].flatMap(y => {
          const point = document.elementFromPoint(left + width / 2, y);
          return el.contains(point) ? [] : [point?.className || "hors écran"];
        });
        return { top, bottom, obstacles };
      });
      expect(mesure.obstacles, `${slug} · ${cible} de ${mesure.top} à ${mesure.bottom} px`).toEqual([]);
    }
    expect(await panier.evaluate(el => el.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}
