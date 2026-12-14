import { expect, test } from "@playwright/test";
import { SHOPPING_COPY } from "../lib/shopping-ai-copy";

test("la formation en IA reste entière et la comparaison accepte les champs facultatifs vides", async ({ page, context, baseURL }) => {
  const c = SHOPPING_COPY.fr;
  await context.addCookies([{ name: "zabelie_lang", value: "fr", url: baseURL! }]);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/assistant", { waitUntil: "networkidle" });
  await page.getByRole("textbox", { name: c.phrase, exact: true }).fill("Je cherche une formation en IA à moins de 100 HTG.");
  await page.getByRole("button", { name: c.apply, exact: true }).click();
  await expect(page.getByLabel(c.query, { exact: true })).toHaveValue("formation en IA");
  await expect(page.getByLabel(c.location, { exact: true })).toHaveValue("");
  const reponse = page.waitForResponse(r => r.url().endsWith("/api/ai/shopping") && r.request().method() === "POST");
  await page.getByRole("button", { name: c.search, exact: true }).click();
  const bilan = await (await reponse).json();
  expect(bilan.intent).toMatchObject({ query: "formation en IA", location: "", need: "", budgetHtg: 99 });
  expect(bilan.question).toBeNull();
  expect(bilan).not.toHaveProperty("localite");
  await expect(page.getByText(c.localiteInconnue)).toHaveCount(0);
});

for (const lang of ["fr", "ht", "en", "es"] as const) {
  test("la phrase reste sur l’appareil et les critères restent modifiables en " + lang, async ({ page, context, baseURL }) => {
    const c = SHOPPING_COPY[lang];
    await context.addCookies([{ name: "zabelie_lang", value: lang, url: baseURL! }]);
    await page.setViewportSize({ width: 360, height: 800 });
    const requetes: string[] = [];
    page.on("request", req => { if (req.url().endsWith("/api/ai/shopping")) requetes.push(req.url()); });
    await page.goto("/assistant", { waitUntil: "networkidle" });
    await page.getByRole("textbox", { name: c.phrase, exact: true }).fill(c.example);
    await page.getByRole("button", { name: c.apply, exact: true }).click();
    await expect(page.getByLabel(c.budgetHtg, { exact: true })).toHaveValue("2500");
    await expect(page.getByLabel(c.location, { exact: true })).toHaveValue("Delmas");
    const occasion = page.getByRole("combobox", { name: c.occasion, exact: true });
    await expect(occasion).toHaveValue("birthday");
    await page.getByLabel(c.budgetHtg, { exact: true }).fill("1800");
    await expect(page.getByLabel(c.budgetHtg, { exact: true })).toHaveValue("1800");
    await page.getByRole("textbox", { name: c.phrase, exact: true }).fill("200 USD");
    await page.getByRole("button", { name: c.apply, exact: true }).click();
    await expect(page.getByText(c.currency, { exact: true })).toBeVisible();
    await expect(page.getByLabel(c.budgetHtg, { exact: true })).toHaveValue("");
    await page.getByRole("button", { name: c.reset, exact: true }).click();
    await expect(occasion).toHaveValue("");
    expect(requetes).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}

test("une recherche avec occasion ne transmet que les champs relus et respecte la correction de prix", async ({ page, context, baseURL }) => {
  await context.addCookies([{ name: "zabelie_lang", value: "fr", url: baseURL! }]);
  const c = SHOPPING_COPY.fr;
  await page.goto("/assistant", { waitUntil: "networkidle" });
  await page.getByRole("textbox", { name: c.phrase, exact: true }).fill("Je cherche un filtre pour la rentrée à Delmas, 2 000 HTG.");
  await page.getByRole("button", { name: c.apply, exact: true }).click();
  await expect(page.getByLabel(c.query, { exact: true })).toHaveValue("filtre");
  const envoi = page.waitForRequest(req => req.url().endsWith("/api/ai/shopping") && req.method() === "POST");
  await page.getByRole("button", { name: c.search, exact: true }).click();
  const corps = (await envoi).postDataJSON();
  expect(corps).not.toHaveProperty("message");
  expect(corps.intent).toMatchObject({ query: "filtre", location: "Delmas", budgetHtg: 2000, occasion: "school" });
  await expect(page.locator("article")).toHaveCount(1);
  await expect(page.getByRole("heading", { name: "Filtre à huile Corolla", exact: true })).toBeVisible();
  await page.getByRole("button", { name: c.edit, exact: true }).click();
  await page.getByLabel(c.budgetHtg, { exact: true }).fill("1499");
  await expect(page.locator("article")).toHaveCount(0);
  await page.getByRole("button", { name: c.search, exact: true }).click();
  await expect(page.locator("main")).toContainText(c.empty);
  await expect(page.locator("article")).toHaveCount(0);
});
