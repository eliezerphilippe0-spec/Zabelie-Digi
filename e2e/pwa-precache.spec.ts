import { test, expect } from "@playwright/test";
import { OFFLINE_KEY } from "../lib/marketplace-offline";

test("la première ouverture hors ligne fonctionne avec le seul précache", async ({ page, context }) => {
  test.setTimeout(90_000);
  // Installer sans visiter l'application évite que le cache HTTP de l'accueil
  // masque l'oubli d'un script, d'une police ou d'une feuille de style.
  await page.route("**/installation-pwa", route => route.fulfill({ contentType: "text/html", body: "<!doctype html><title>Installation</title>" }));
  await page.goto("/installation-pwa");
  const chemins = await page.evaluate(async key => {
    localStorage.setItem(key, JSON.stringify([{ slug: "offre-test", title: "Offre témoin", priceHTG: 100, viewedAt: Date.now() }]));
    await navigator.serviceWorker.register("/sw.js");
    await navigator.serviceWorker.ready;
    const urls: string[] = [];
    for (const nom of await caches.keys()) {
      for (const req of await (await caches.open(nom)).keys()) urls.push(new URL(req.url).pathname);
    }
    return urls;
  }, OFFLINE_KEY);
  expect(chemins).toContain("/hors-ligne");
  expect(chemins.filter(path => /\/chunks\/app\/(admin|tableau-de-bord|panier|catalogue)\//.test(path))).toEqual([]);
  await context.setOffline(true);
  await page.goto("/catalogue");
  await expect(page.getByRole("heading", { name: "Offre témoin" })).toBeVisible();
  const ressources = await page.evaluate(() => [
    ...Array.from(document.scripts, script => script.src),
    ...Array.from(document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]'), link => link.href),
  ].filter(Boolean).map(url => new URL(url).pathname).filter(path => path.startsWith("/_next/static/")));
  expect(ressources.some(path => path.endsWith(".css"))).toBe(true);
  expect(ressources.filter(path => !chemins.includes(path))).toEqual([]);

  // En production, le HTML et le chargeur webpack de Vercel ajoutent
  // ?dpl=… aux fichiers. Le manifeste local ne porte pas ce paramètre.
  const absents = await page.evaluate(async fichiers => {
    const manquants: string[] = [];
    for (const fichier of fichiers) {
      try {
        const rep = await fetch(fichier + "?dpl=dpl_test");
        if (!rep.ok || !(await rep.blob()).size) manquants.push(fichier);
      } catch {
        manquants.push(fichier);
      }
    }
    return manquants;
  }, chemins.filter(path => path.startsWith("/_next/static/")));
  expect(absents).toEqual([]);
});
