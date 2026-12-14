import assert from "node:assert/strict";
import { test } from "node:test";
import { loadRoute } from "./helpers/route-harness";
import type { photoFiche } from "../lib/product-image";

const source = "https://boutique.example/storage/v1/object/public/covers/chemise.webp?v=4";
function charger(actif: boolean) {
  const image = loadRoute("lib/product-image.ts", {}, {
    NEXT_PUBLIC_SUPABASE_IMAGE_TRANSFORM: actif ? "1" : "0",
  });
  return image.photoFiche as unknown as typeof photoFiche;
}

test("sans transformation disponible, la fiche garde la photo du vendeur et son numéro de révision", () => {
  for (const [photo, url] of [[charger(false), source], [charger(true), "https://boutique.example/photo.jpg"], [charger(true), null]] as const) {
    const image = photo(url);
    assert.equal(image.src, url);
    assert.equal(image.srcSet, undefined);
    assert.equal(image.sizes, undefined);
  }
});

test("la galerie propose une seule ressource par largeur et tient compte des deux colonnes dès la tablette", () => {
  const image = charger(true)(source);
  const candidats = image.srcSet!.split(", ");
  const largeurs = candidats.map(candidat => {
    const [url, descripteur] = candidat.split(" ");
    const params = new URL(url).searchParams;
    assert.equal(params.get("v"), "4");
    assert.equal(descripteur, params.get("width") + "w");
    return Number(params.get("width"));
  });
  assert.deepEqual(largeurs, [200, 320, 480, 640, 1000]);
  assert.equal(candidats.at(-1), image.src + " 1000w");
  assert.ok(image.sizes?.includes("(min-width: 48rem) calc(50vw - 32px)"));
});
