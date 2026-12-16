import { test, expect } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { OFFLINE_KEY } from "../lib/marketplace-offline";

// La base simulée du projet physique contient une seule offre publiée.
test.describe("première carte sur connexion lente", () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 360, height: 640 } });
  for (const route of ["/", "/catalogue"]) {
    test(`${route} sert la photo prioritaire visible dès le HTML`, async ({ page }) => {
      await page.goto(route);
      const photo = page.locator("main [data-product-card] img").first();
      await expect(photo).toHaveAttribute("loading", "eager");
      await expect(photo).toHaveAttribute("fetchpriority", "high");
      await expect(photo).toHaveCSS("opacity", "1");
      await expect(photo).toHaveCSS("transition-duration", "0s");
      await expect(photo).toBeInViewport();
      expect(await photo.evaluate(el => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
    });
  }
});

for (const viewport of [
  { width: 360, height: 800 }, { width: 390, height: 844 }, { width: 412, height: 915 },
  { width: 1280, height: 720 }, { width: 1440, height: 1000 },
]) {
  test(`accueil : une offre réelle reste visible à ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "Les offres des vendeurs haïtiens" })).toBeVisible();
    const product = page.getByRole("heading", { name: "Filtre à huile Corolla" });
    await expect(product).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    const price = page.locator("[data-home-selection] .prix").first();
    await expect(price).toBeInViewport({ ratio: 1 });
    const bottom = await price.evaluate(e => e.getBoundingClientRect().bottom);
    expect(bottom).toBeLessThanOrEqual(viewport.height - (viewport.width < 768 ? 60 : 0));
    await expect(page.getByText("Zabelie met en relation", { exact: false })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await product.click();
    await expect(page).toHaveURL(/\/produit\/filtre-huile-corolla$/);
    await expect(page.getByRole("heading", { level: 1, name: "Filtre à huile Corolla" })).toBeVisible();
  });
}

test("pour un proche, choisir la commune sans changer la zone de l’acheteur", async ({ page, request }) => {
  const actorA = randomUUID(), scenario = randomUUID();
  const stub = "http://127.0.0.1:15421/__profile-identity";
  const init = await request.post(stub, { data: { scenario, actorA, actorB: randomUUID(), withZones: true } });
  expect(init.ok()).toBeTruthy();
  const { zones } = await (await request.get(stub + "?scenario=" + scenario)).json();
  const session = { access_token: "profile-identity-" + actorA, refresh_token: "fixture", token_type: "bearer",
    expires_at: 4102444800, expires_in: 3600, user: { id: actorA, aud: "authenticated", role: "authenticated" } };
  await page.context().addCookies([
    { name: "sb-127-auth-token", value: "base64-" + Buffer.from(JSON.stringify(session)).toString("base64url"), domain: "127.0.0.1", path: "/" },
    { name: "zabelie_zone", value: zones[0].id, domain: "127.0.0.1", path: "/", httpOnly: true },
  ]);
  await page.setViewportSize({ width: 360, height: 800 });
  const reponse = await page.goto("/", { waitUntil: "networkidle" });
  // Inspecter le HTML initial et le sélecteur interactif de la même visite.
  const initial = await page.evaluate(html => {
    const doc = new DOMParser().parseFromString(html, "text/html");
    const select = doc.querySelector<HTMLSelectElement>("#home-commune");
    return [select?.disabled, select?.options.length, doc.querySelector(".home-destination-actions a")?.getAttribute("href")];
  }, await reponse!.text());
  expect(initial).toEqual([true, 1, "/catalogue"]);
  const choix = page.getByRole("combobox", { name: "Choisir une commune" });
  await expect(choix).toBeEnabled();
  await expect(choix.locator("option", { hasText: "Commune fictive" })).toHaveCount(1);
  await expect(choix).toHaveValue("");
  const prix = page.locator("[data-home-selection] .prix").first();
  await expect(prix).toBeInViewport({ ratio: 1 });
  expect(await prix.evaluate(e => e.getBoundingClientRect().bottom)).toBeLessThanOrEqual(740);
  await page.getByRole("button", { name: "Pour un proche" }).click();
  await expect(page.locator(".home-destination").getByRole("link", { name: /Comment ça marche/ })).toBeVisible();
  await choix.selectOption({ label: "Commune fictive" });
  await page.getByRole("link", { name: /Voir les articles/ }).click();
  await expect(page).toHaveURL(url => url.pathname === "/catalogue" && url.searchParams.get("univers") === "objets"
    && url.searchParams.get("zd") === zones[0].id && url.searchParams.get("zk") === zones[1].id);
  expect((await page.context().cookies()).find(c => c.name === "zabelie_zone")?.value).toBe(zones[0].id);
  await expect(page.getByText(/Vérifiez le lieu, la date/)).toBeVisible();
  await page.goBack();
  await expect(page.getByRole("button", { name: "Pour un proche" })).toHaveAttribute("aria-pressed", "true");
  await expect(choix).toHaveValue(new RegExp(zones[1].id));
  await page.getByRole("button", { name: "Pour moi" }).click();
  await expect(choix).toHaveValue("");
  await choix.selectOption({ value: zones[0].id });
  await expect(page.locator(".home-destination-actions a")).toHaveAttribute("href", "/catalogue?zd=" + zones[0].id);
  await page.getByRole("button", { name: "Pour un proche" }).click();
  await expect(choix).toHaveValue(new RegExp(zones[1].id));
});

test("reprendre une consultation depuis l’accueil puis l’effacer", async ({ page }) => {
  await page.goto("/produit/filtre-huile-corolla");
  await expect.poll(() => page.evaluate(k => localStorage.getItem(k), OFFLINE_KEY)).toContain("filtre-huile-corolla");
  await page.goto("/");
  const recent = page.locator(".home-return details");
  await recent.locator("summary").click();
  await expect(recent.getByRole("link", { name: /Filtre à huile/ })).toHaveAttribute("href", "/produit/filtre-huile-corolla");
  await expect(recent.locator(".prix")).toHaveCount(0);
  await recent.getByRole("button", { name: /Effacer/ }).click();
  await expect(recent).toHaveCount(0);
  expect(await page.evaluate(k => localStorage.getItem(k), OFFLINE_KEY)).toBeNull();
});
