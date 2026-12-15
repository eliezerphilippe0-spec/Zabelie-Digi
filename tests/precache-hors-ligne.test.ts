import { test } from "node:test";
import assert from "node:assert/strict";
import { assetHorsLigne } from "../lib/precache-hors-ligne.mjs";

function pointsEntree() {
  return new Map([
    ["main-app", { getFiles: () => ["static/chunks/webpack-ab.js", "static/chunks/42-ab.js"] }],
    ["app/layout", { getFiles: () => ["static/css/cd.css", "static/chunks/app/layout-cd.js"] }],
    ["app/hors-ligne/page", { getFiles: () => ["static/chunks/86-ef.js", "static/chunks/app/hors-ligne/page-gh.js"] }],
    ["app/admin/page", { getFiles: () => ["static/chunks/42-ab.js", "static/chunks/98-ab.js", "static/chunks/app/admin/page-ab.js"] }],
  ]);
}

test("le précache conserve les dépendances partagées et écarte celles des autres routes", () => {
  const compilation = { entrypoints: pointsEntree() };
  const garde = (name: string) => assetHorsLigne({ compilation, asset: { name } });
  for (const name of [
    "static/chunks/webpack-ab.js", "static/chunks/42-ab.js", "static/chunks/86-ef.js",
    "static/css/cd.css", "static/chunks/app/layout-cd.js", "static/chunks/app/hors-ligne/page-gh.js",
    "static/media/manrope-latin.woff2", "static/chunks/polyfills-98.js",
  ]) assert.equal(garde(name), true, name);
  for (const name of [
    "static/chunks/app/admin/page-ab.js", "static/chunks/98-ab.js", "static/chunks/app/panier/page-cd.js",
    "static/chunks/app/tableau-de-bord/page-ef.js", "static/media/photo.webp",
  ]) assert.equal(garde(name), false, name);
});

test("une entrée indispensable qui change de nom fait échouer la compilation", () => {
  for (const nom of ["main-app", "app/layout", "app/hors-ligne/page"]) {
    const entrypoints = pointsEntree();
    entrypoints.delete(nom);
    assert.throws(() => assetHorsLigne({ compilation: { entrypoints }, asset: { name: "static/chunks/42-ab.js" } }), /entrée webpack absente/);
  }
});
