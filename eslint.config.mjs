import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

// Next 16.4 ne remplace que le premier séparateur du chemin Windows dans
// no-img-element. La règle ne reconnaît alors plus les routes Open Graph.
// Lui fournir les deux chemins au même format, sans modifier le plugin partagé.
function cheminsImages(configs) {
  if (process.platform !== "win32") return configs;
  const next = configs.find(c => c.plugins?.["@next/next"]).plugins["@next/next"];
  const image = next.rules["no-img-element"];
  const regle = {
    ...image,
    create(context) {
      return image.create(Object.create(context, {
        cwd: { value: context.cwd.replaceAll("\\", "/") },
        filename: { value: context.filename.replaceAll("\\", "/") },
      }));
    },
  };
  const plugin = { ...next, rules: { ...next.rules, "no-img-element": regle } };
  return configs.map(c => c.plugins?.["@next/next"] === next
    ? { ...c, plugins: { ...c.plugins, "@next/next": plugin } }
    : c);
}

/**
 * Configuration ESLint à plat (Next 16).
 *
 * `next lint` a disparu avec Next 16 : le script `lint` du dépôt rendait
 * « Invalid project directory … /lint » — une erreur qui se lisait comme un
 * échec de lint, alors qu'aucun lint ne tournait, ni ici ni en CI (audit du
 * 2026-09-02, constat #7). Un contrôle qui ne bloque rien est un vœu ; celui-ci
 * bloque le job `build`.
 */
const config = [
  ...cheminsImages(nextVitals),
  ...nextTs,
  {
    ignores: [".next/**", "node_modules/**", "public/sw.js", "supabase/**", "validation/**"],
  },
  {
    rules: {
      "react-hooks/set-state-in-effect": "warn",
      "react-hooks/immutability": "warn",
      "react-hooks/refs": "warn",
    },
  },
  {
    // Les tests ré-importent des modules APRÈS avoir changé l'environnement
    // (`config-supabase`, `fixtures-gate`) : `require()` est le seul moyen de
    // forcer une évaluation fraîche en CommonJS. Légitime ici, nulle part
    // ailleurs.
    files: ["tests/**/*.ts"],
    rules: { "@typescript-eslint/no-require-imports": "off" },
  },
];

export default config;
