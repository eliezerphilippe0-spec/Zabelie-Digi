import type { Lang } from "@/lib/i18n";
export const EDITORIAL_PATHS = ["/aide", "/a-propos", "/recharges"] as const;
export type EditorialPath = (typeof EDITORIAL_PATHS)[number];
export function editorialLangFromPath(path: string): Lang | undefined {
  return /^\/(fr|ht|en|es)\/(aide|a-propos|recharges)\/?$/.exec(path)?.[1] as Lang | undefined;
}
export function editorialLanguagePath(path: string, lang: Lang): string | null {
  const base = path.replace(/^\/(fr|ht|en|es)(?=\/)/, "").replace(/\/$/, "");
  return EDITORIAL_PATHS.some((item) => item === base) ? `/${lang}${base}` : null;
}
/* Canonique, hreflang et `robots` des pages éditoriales : `metaLangue` de
 * `lib/langue-url.ts`, la même règle que le reste du site (`cheminLocalise`
 * donne déjà `/fr/aide`). Seules `ht` et `fr` sont annoncées ; `/en/aide` et
 * `/es/aide` restent servies, en `noindex, follow`, canonique vers `/fr/…`. */
