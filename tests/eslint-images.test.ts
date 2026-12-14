import { test } from "node:test";
import assert from "node:assert/strict";
import { ESLint } from "eslint";

test("Next distingue la carte Open Graph d’une image dans une page produit", async () => {
  const eslint = new ESLint();
  const exemple = 'export default function Cover() { return <img src="/photo.jpg" alt="" />; }';
  for (const [fichier, attendu] of [["opengraph-image.tsx", 0], ["page.tsx", 1]] as const) {
    const [resultat] = await eslint.lintText(exemple, { filePath: `app/produit/[slug]/${fichier}` });
    assert.equal(resultat.fatalErrorCount, 0);
    assert.equal(resultat.messages.filter(m => m.ruleId === "@next/next/no-img-element").length,
      attendu, fichier);
  }
});
