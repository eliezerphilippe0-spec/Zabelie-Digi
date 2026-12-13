import { test, expect, type Page } from "@playwright/test";
import { libellesAlertes } from "../lib/alertes-achat-libelles";

const texte = libellesAlertes("fr");
const cle = "zabelie:alertes-achat:v1:";

async function ouvrirFavoris(page: Page) {
  const session = {
    access_token: "collections-list-alertes-achat",
    refresh_token: "rafraichissement-de-test",
    token_type: "bearer",
    expires_in: 3600,
    expires_at: 4102444800,
    user: { id: "11111111-1111-1111-1111-111111111111", aud: "authenticated", role: "authenticated",
      email: "achte@example.ht", app_metadata: {}, user_metadata: {}, created_at: "2026-01-01T00:00:00Z" },
  };
  await page.context().addCookies([{
    name: "sb-127-auth-token", value: "base64-" + Buffer.from(JSON.stringify(session)).toString("base64url"),
    domain: "127.0.0.1", path: "/",
  }]);
  await page.goto("/favoris");
}

const choix = (page: Page) => page.evaluate(prefixe => Object.keys(localStorage).filter(k => k.startsWith(prefixe)), cle);

test("alertes internes : activation au clavier, relecture, consentements séparés et retrait", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await ouvrirFavoris(page);
  const main = page.getByRole("main");
  const suivre = main.getByRole("button", { name: texte.suivre, exact: true });
  await expect(suivre).toBeEnabled();
  expect(await choix(page)).toEqual([]);
  await suivre.press("Enter");
  await expect(main.getByRole("button", { name: texte.arreter })).toHaveAttribute("aria-pressed", "true");
  await page.reload();
  await expect(main.getByRole("button", { name: texte.arreter })).toBeEnabled();
  await main.getByRole("navigation").getByRole("link", { name: texte.titre }).click();
  await expect(main.getByRole("link", { name: "Filtre à huile Corolla" })).toBeVisible();
  await expect(main.getByText(texte.baisse, { exact: true })).toHaveCount(0);
  const activer = main.getByRole("button", { name: texte.activer });
  await expect(activer).toHaveAttribute("aria-pressed", "false");
  await activer.click();
  await expect(main.getByText(texte.rien)).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await main.getByRole("button", { name: texte.couper }).click();
  await expect(main.getByRole("link", { name: "Filtre à huile Corolla" })).toBeVisible();
  await main.getByRole("button", { name: texte.effacer }).click();
  await expect.poll(() => choix(page)).toEqual([]);
  await page.reload();
  await expect(main.getByText(texte.indication)).toBeVisible();
  await expect(main.getByRole("button", { name: texte.effacer })).toHaveCount(0);
});

test("alertes internes : un refus d’écriture ne confirme jamais l’activation", async ({ page }) => {
  await page.addInitScript(prefixe => {
    const ecrire = Storage.prototype.setItem;
    Storage.prototype.setItem = function (nom, valeur) {
      if (nom.startsWith(prefixe)) throw new DOMException("Quota", "QuotaExceededError");
      ecrire.call(this, nom, valeur);
    };
  }, cle);
  await ouvrirFavoris(page);
  const suivre = page.getByRole("button", { name: texte.suivre, exact: true });
  await suivre.click();
  await expect(page.getByText(texte.erreur, { exact: true })).toBeVisible();
  await expect(suivre).toHaveAttribute("aria-pressed", "false");
  expect(await choix(page)).toEqual([]);
});
