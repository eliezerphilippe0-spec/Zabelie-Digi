import { test, expect, type Page } from "@playwright/test";
import { creativeCopy as c } from "../lib/creative-copy";
import { DEFAULT_CREATIVE_SETTINGS, REVIEW_CHECKS, type CreativeJob } from "../lib/creative-studio";

const product = { id: "11400000-0000-4000-8000-000000000010", title: "Pwodwi tès — Estidyo", price_htg: 1500, cover_url: "", has_variants: false };
const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFgAI/ScLbtAAAAABJRU5ErkJggg==", "base64");
async function prepare(page: Page, enabled = true) {
  const session = { access_token: "vendeur-preparation", refresh_token: "fixture", token_type: "bearer", expires_in: 3600, expires_at: 4102444800,
    user: { id: "22222222-2222-2222-2222-222222222222", aud: "authenticated", role: "authenticated", email: "fixture@test.local", app_metadata: {}, user_metadata: {}, created_at: "2026-01-01T00:00:00Z" } };
  await page.context().addCookies([{ name: "sb-127-auth-token", value: "base64-" + Buffer.from(JSON.stringify(session)).toString("base64url"), domain: "127.0.0.1", path: "/" }]);
  let job: CreativeJob | null = null;
  await page.route("**/api/creative-studio**", async route => {
    const req = route.request(), url = new URL(req.url());
    if (url.pathname.endsWith("/media")) return route.fulfill({ contentType: "image/png", body: png });
    if (url.pathname === "/api/creative-studio" && req.method() === "GET") return route.fulfill({ json: { products: [product], jobs: [], enabled, dailyLimit: enabled ? 5 : 0 } });
    if (url.pathname === "/api/creative-studio" && req.method() === "POST") {
      const body = req.postDataJSON();
      expect(body.settings.audience_cible).toBe("haiti_diaspora");
      expect(body.copies[0].accroche).toBe("Bèl òf pou lakay ou");
      job = { id: body.requestId, product_id: product.id, product: { ...product, cover_url: "/api/creative-studio/" + body.requestId + "/media?kind=product" },
        settings: body.settings, copies: body.copies, price_label: null, status: "completed", asset_ready: true, decision: null, error_code: null, rule_version: "R-STUDIO-01/1", created_at: "2026-09-23T01:00:00Z" };
    } else if (req.method() === "PATCH" && job) {
      const body = req.postDataJSON(); expect(body.checks).toHaveLength(REVIEW_CHECKS.length); job.decision = body.decision;
    } else if (url.searchParams.has("export")) expect(job?.decision).toBe("accepted");
    return route.fulfill({ json: job });
  });
  await page.goto("/studio-creatif");
  await expect(page.getByRole("heading", { name: c.title, exact: true })).toBeVisible();
}
test("Studio Kreyòl-first: correct defaults, explicit international language and mobile layout", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 }); await prepare(page, false);
  await expect(page.getByLabel(c.audience, { exact: true })).toHaveValue(DEFAULT_CREATIVE_SETTINGS.audience_cible);
  await expect(page.getByLabel(c.profile, { exact: true })).toHaveValue("auto");
  await expect(page.getByRole("checkbox", { name: "Kreyòl ayisyen", exact: true })).toBeChecked();
  await expect(page.getByRole("checkbox", { name: "Français", exact: true })).toBeChecked();
  await expect(page.getByRole("button", { name: c.generate })).toBeDisabled();
  await page.getByLabel(c.audience, { exact: true }).selectOption("international");
  await expect(page.getByRole("checkbox", { name: "Kreyòl ayisyen", exact: true })).not.toBeChecked();
  await expect(page.getByRole("checkbox", { name: "Français", exact: true })).not.toBeChecked();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: "validation/studio-creatif-mobile.png", fullPage: true });
});
test("Studio: immutable generation, seven checks, multilingual preview and approved PNG export", async ({ page }) => {
  await prepare(page);
  await page.getByLabel(c.headline, { exact: true }).nth(0).fill("Bèl òf pou lakay ou");
  await page.getByLabel(c.cta, { exact: true }).nth(0).fill("Gade pwodwi a");
  await page.getByLabel(c.headline, { exact: true }).nth(1).fill("Découvrez votre prochain coup de cœur");
  await page.getByLabel(c.cta, { exact: true }).nth(1).fill("Voir le produit");
  await page.getByRole("button", { name: c.generate, exact: true }).click();
  await expect(page.locator("canvas")).toBeVisible();
  await expect(page.getByRole("button", { name: c.export, exact: false })).toBeDisabled();
  await expect(page.getByLabel(c.headline, { exact: true }).nth(0)).toBeDisabled();
  for (const key of REVIEW_CHECKS) await page.getByLabel(c.checks[key], { exact: true }).check();
  await page.getByRole("button", { name: c.accept, exact: true }).click();
  await expect(page.getByText(c.accepted, { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Français", exact: true }).click();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: c.export, exact: false }).click();
  expect((await download).suggestedFilename()).toMatch(/-fr\.png$/);
  expect(await page.locator("canvas").evaluate((node: HTMLCanvasElement) => [node.width, node.height])).toEqual([1080,1350]);
  await page.screenshot({ path: "validation/studio-creatif-desktop.png", fullPage: true });
});
