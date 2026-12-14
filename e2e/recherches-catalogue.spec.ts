import { expect, test } from "@playwright/test";

test.beforeEach(async ({ context, baseURL }) => {
  await context.addCookies([{ name: "zabelie_lang", value: "fr", url: baseURL! }]);
});

for (const width of [390, 1440]) {
  test("la fiche rend la recherche, le tri, la position et le focus à " + width + " px", async ({ page }) => {
    await page.setViewportSize({ width, height: 760 });
    const lien = "/catalogue?q=a&max=5000&tri=prix-croissant";
    await page.goto(lien, { waitUntil: "networkidle" });
    const offre = page.locator('main a[href="/produit/audit-instagram"]');
    await offre.evaluate(a => a.scrollIntoView({ block: "center", behavior: "instant" }));
    await offre.focus();
    const y = await page.evaluate(() => window.scrollY);
    expect(y).toBeGreaterThan(0);
    await offre.press("Enter");
    const retour = page.locator("main").getByRole("link", { name: /Retour au catalogue/ });
    await expect(retour).toHaveAttribute("href", lien);
    await retour.click();
    await expect(page).toHaveURL(lien);
    await expect(offre).toBeFocused();
    await expect.poll(async () => Math.abs(await page.evaluate(() => window.scrollY) - y)).toBeLessThan(5);
    await expect(page.locator('main input[name="max"]')).toHaveValue("5000");
  });
}

test("une recherche vide se suit sur demande et s'efface sur l'appareil", async ({ page }) => {
  const cle = "zabelie:recherche-suivie";
  const lire = () => page.evaluate(k => localStorage.getItem(k), cle);
  const lien = "/catalogue?q=telephone&max=3000";
  await page.goto(lien, { waitUntil: "networkidle" });
  await page.getByText("Me prévenir à mon retour").click();
  await expect(page.getByText(/resteront visibles sur cet appareil pendant 30 jours/)).toBeVisible();
  expect(await lire()).toBeNull();
  await page.getByRole("button", { name: "Activer l’alerte" }).click();
  await expect(page.getByRole("link", { name: "telephone", exact: true })).toHaveAttribute("href", lien);
  await page.goto("/catalogue");
  await expect(page.getByRole("link", { name: "telephone", exact: true })).toHaveAttribute("href", lien);
  await page.getByRole("button", { name: "Effacer l’alerte" }).click();
  expect(await lire()).toBeNull();
  await page.reload();
  await expect(page.getByRole("button", { name: "Effacer l’alerte" })).toHaveCount(0);
});

test("une offre apparue après activation est signalée à la réouverture du catalogue", async ({ page }) => {
  await page.goto("/catalogue");
  await page.evaluate(() => localStorage.setItem("zabelie:recherche-suivie", JSON.stringify({
    href: "/catalogue?q=Lightroom", date: Date.now() - 86_400_000,
  })));
  await page.reload();
  await expect(page.getByText("Des offres correspondent à votre recherche")).toBeVisible();
  await page.getByRole("link", { name: "Lightroom", exact: true }).click();
  await expect(page.locator('main a[href="/produit/pack-presets-lightroom-afro"]')).toBeVisible();
});

test("l’avis local exige un second accord, masque les mots cherchés et ne se répète pas", async ({ page }) => {
  await page.addInitScript(() => {
    // Double local. Aucun dialogue du système, aucune notification réelle.
    class Avis {
      static get permission() { return sessionStorage.getItem("accord") || "default"; }
      static async requestPermission() {
        sessionStorage.setItem("accord", "granted");
        return "granted";
      }
      constructor(titre: string, options: unknown) {
        sessionStorage.setItem("avis", (sessionStorage.getItem("avis") ?? "") + JSON.stringify({ titre, options }));
      }
    }
    Object.defineProperty(window, "Notification", { configurable: true, value: Avis });
  });
  await page.goto("/catalogue?q=telephone", { waitUntil: "networkidle" });
  await page.getByText("Me prévenir à mon retour").click();
  await page.getByRole("button", { name: "Activer l’alerte" }).click();
  await page.getByText("Notifications sur cet appareil").click();
  expect(await page.evaluate(() => sessionStorage.getItem("accord"))).toBeNull();
  await page.getByRole("button", { name: "Autoriser les notifications" }).click();
  await expect(page.getByRole("button", { name: "Désactiver les notifications" })).toBeVisible();
  const avis = () => page.evaluate(() => sessionStorage.getItem("avis"));
  expect(await avis()).toBeNull();
  await page.evaluate(() => {
    const cle = "zabelie:recherche-suivie";
    const suivi = JSON.parse(localStorage.getItem(cle)!);
    localStorage.setItem(cle, JSON.stringify({ ...suivi, href: "/catalogue?q=Lightroom" }));
  });
  await page.goto("/catalogue");
  await expect.poll(avis).toContain("Une nouvelle offre");
  const premier = await avis();
  expect(premier).not.toContain("Lightroom");
  await page.reload({ waitUntil: "networkidle" });
  await expect(page.getByText("Des offres correspondent à votre recherche")).toBeVisible();
  expect(await avis()).toBe(premier);
  await page.getByText("Notifications sur cet appareil").click();
  await page.getByRole("button", { name: "Désactiver les notifications" }).click();
  await expect(page.getByRole("button", { name: "Autoriser les notifications" })).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem("zabelie:recherche-suivie"))).not.toContain("notification");
});
