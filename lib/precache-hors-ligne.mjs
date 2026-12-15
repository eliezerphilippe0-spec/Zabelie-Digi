// Avec Next App Router, le manifeste client de /hors-ligne référence aussi
// les composants de la racine. getFiles() inclut les morceaux partagés et
// les feuilles de style, même si leurs noms changent à chaque compilation.
const entrees = [
  "main-app",
  "app/layout",
  "app/page",
  "app/error",
  "app/global-error",
  "app/not-found",
  "app/hors-ligne/page",
];

/** Condition webpack de Serwist. Un document de secours seul ne suffit pas
 * pour relire la sélection locale lors de la première coupure de réseau. */
export function assetHorsLigne({ asset, compilation }) {
  const { entrypoints } = compilation;
  for (const nom of ["main-app", "app/layout", "app/hors-ligne/page"]) {
    if (!entrypoints.has(nom)) throw new Error(`Précache hors ligne incomplet, entrée webpack absente ${nom}`);
  }
  // Ces ressources ne figurent pas dans getFiles() des points d'entrée.
  if (/^static\/(?:media\/[^/]+\.woff2|chunks\/polyfills-[^/]+\.js)$/.test(asset.name)) return true;
  return entrees.some(nom => entrypoints.get(nom)?.getFiles().includes(asset.name));
}
