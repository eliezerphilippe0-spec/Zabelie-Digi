import assert from "node:assert/strict";
import { test } from "node:test";
import { getImageProps, type ImageProps } from "next/image";
import { loadRoute } from "./helpers/route-harness";
import type { vignettesCarte } from "../lib/photo-carte";

const origine = "https://zabelie-test.supabase.co";
const source = origine + "/storage/v1/object/public/product-covers/produit/cover-photo.webp?v=4";

function charger(transformation = false) {
  const appels: ImageProps[] = [];
  const env = {
    NEXT_PUBLIC_SUPABASE_IMAGE_TRANSFORM: transformation ? "1" : "0",
  };
  const carte = loadRoute("lib/photo-carte.ts", {
    "./product-image": loadRoute("lib/product-image.ts", {}, env),
    "./supabase/config": { configPublique: () => ({ url: origine }) },
    "next/image": {
      getImageProps(options: ImageProps) {
        appels.push(options);
        // Hors de Next, le lanceur de tests ne charge pas remotePatterns.
        // Garder les vraies largeurs et le format des descripteurs de Next.
        return getImageProps({ ...options, src: "/cover-photo.webp?v=4" });
      },
    },
  }, env);
  return { vignettes: carte.vignettesCarte as unknown as typeof vignettesCarte, appels };
}

test("les cartes du projet conservent la révision et limitent les largeurs à 640 px", () => {
  const { vignettes, appels } = charger();
  const largeurs = vignettes(source)?.split(", ").map(s => s.split(" ")[1]);
  assert.deepEqual(largeurs, ["256w", "384w", "640w"]);
  assert.equal(appels.length, 1);
  assert.equal(appels[0].src, source);
  assert.match(appels[0].sizes!, /45vw/);
});

test("une image hors du stockage public de couvertures conserve sa source directe", () => {
  const { vignettes, appels } = charger();
  for (const src of [
    null, "/image.webp", "data:image/png;base64,AA==", source.replace("https:", "http:"),
    source.replace("zabelie-test", "ailleurs"), source.replace("product-covers", "product-files"),
    source.replace("public/", "sign/"), source.replace(".webp", ".svg"), source + "&token=prive",
  ]) assert.equal(vignettes(src), undefined);
  assert.equal(appels.length, 0);
});

test("les transformations Supabase déjà disponibles ne sont pas optimisées une seconde fois", () => {
  const { vignettes, appels } = charger(true);
  assert.match(vignettes(source)!, /render\/image\/public\/product-covers/);
  assert.equal(appels.length, 0);
});
