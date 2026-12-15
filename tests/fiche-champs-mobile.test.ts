import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { compile } from "tailwindcss";

test("les champs du destinataire et du code promo gardent la taille de base et une cible de 44 px", () => {
  const source = readFileSync("components/buy-button.tsx", "utf8");
  const champs = source.match(/<input\b[\s\S]*?\/>/g) ?? [];
  for (const valeur of ["recipientInput[field]", "code"]) {
    const champ = champs.find(element => element.includes(`value={${valeur}}`));
    const classes = champ?.match(/className="([^"]+)"/)?.[1].split(/\s+/) ?? [];
    assert.ok(classes.includes("text-base"), valeur);
    assert.ok(classes.includes("min-h-11"), valeur);
  }
});

test("le bandeau laisse la navigation et le rappel accessibles et défile sur un écran court", async () => {
  const fiche = readFileSync("app/produit/[slug]/page.tsx", "utf8");
  assert.match(fiche, /<\/RappelAchat>\s*\)\}\s*\{pixels && <SellerPixels/);
  const source = readFileSync("components/seller-pixels.tsx", "utf8");
  const classes = source.match(/data-bandeau-pixels\s+className="([^"]+)"/)?.[1] ?? "";
  const tailwind = await compile("@tailwind utilities; @theme { --breakpoint-md: 48rem; --spacing: 0.25rem; }");
  const css = tailwind.build(classes.split(/\s+/));
  assert.match(css, /\.rappel-achat \+ [^{]+\{\s*--pixels-rappel:/);
  assert.match(css, /--pixels-bas: [^;]*--barre-nav-h[^;]*safe-area-inset-bottom[^;]*--pixels-rappel/);
  assert.match(css, /bottom: var\(--pixels-bas\)/);
  assert.match(css, /max-height: calc\(100dvh - var\(--pixels-bas\)/);
  assert.match(css, /overflow-y: auto/);
});
