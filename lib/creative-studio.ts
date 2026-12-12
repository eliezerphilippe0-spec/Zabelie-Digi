import { z } from "zod";

export const CREATIVE_RULE_VERSION = "R-STUDIO-01/1";
export const AUDIENCES = ["haiti", "diaspora", "haiti_diaspora", "international"] as const;
export const PROFILES = ["auto", "femme", "homme", "couple", "famille", "entrepreneur", "professionnel", "jeune_adulte", "aucun"] as const;
export const DIRECTIONS = ["auto", "premium", "moderne", "minimaliste", "luxe", "tech", "chaleureux", "énergique"] as const;
export const LANGUAGES = ["ht", "fr", "en", "es"] as const;
export const MARKETS = ["usa", "canada", "france", "caraibes"] as const;
export const OBJECTIVES = ["notoriete", "vente", "promo", "lancement"] as const;
export const SECTORS = ["general", "cosmetique", "electronique", "alimentation", "b2b"] as const;
export const FORMATS = ["1:1", "4:5", "9:16", "16:9"] as const;
export type Audience = typeof AUDIENCES[number];
export type AdLanguage = typeof LANGUAGES[number];
export function defaultLanguages(audience: Audience, market?: string): AdLanguage[] {
  if (audience === "haiti") return ["ht"];
  if (audience === "haiti_diaspora") return ["ht", "fr"];
  if (audience === "diaspora") return [market === "canada" || market === "france" || market === "caraibes" ? "fr" : "en"];
  return [];
}
export const settingsSchema = z.object({
  audience_cible: z.enum(AUDIENCES).default("haiti_diaspora"),
  profil_personnages: z.enum(PROFILES).default("auto"),
  langue_pub: z.array(z.enum(LANGUAGES)).min(1).max(4).refine(v => new Set(v).size === v.length),
  direction_artistique: z.enum(DIRECTIONS).default("auto"),
  marche_diaspora: z.enum(MARKETS).nullable().default(null),
  objectif: z.enum(OBJECTIVES).default("vente"),
  secteur: z.enum(SECTORS).default("general"),
  cible: z.enum(["ouverte", "femme", "homme"]).default("ouverte"),
  produit_seul: z.boolean().default(false),
  format: z.enum(FORMATS).default("4:5"),
  afficher_prix: z.boolean().default(false),
}).strict();
export type CreativeSettings = z.infer<typeof settingsSchema>;
export const DEFAULT_CREATIVE_SETTINGS: CreativeSettings = settingsSchema.parse({ langue_pub: ["ht", "fr"] });
const text = (max: number) => z.string().trim().min(1).max(max).refine(s => !/[\u0000-\u001f\u007f<>]/.test(s));
export const copySchema = z.object({ langue: z.enum(LANGUAGES), accroche: text(85), cta: text(30) }).strict();
export type AdCopy = z.infer<typeof copySchema>;
export const generationSchema = z.object({
  requestId: z.string().uuid(), productId: z.string().uuid(), settings: settingsSchema,
  copies: z.array(copySchema).min(1).max(4),
}).strict().superRefine((v, ctx) => {
  if (v.copies.length !== v.settings.langue_pub.length || new Set(v.copies.map(c => c.langue)).size !== v.copies.length ||
    v.copies.some(c => !v.settings.langue_pub.includes(c.langue))) ctx.addIssue({ code: "custom", message: "language_mismatch" });
});
export const REVIEW_CHECKS = ["produit_fidele", "sans_caricature", "sans_pauvrete", "sans_colorisme", "sans_personne_reelle", "sans_texte_genere", "texte_valide"] as const;
export const reviewSchema = z.object({
  decision: z.enum(["accepted", "rejected"]),
  checks: z.array(z.enum(REVIEW_CHECKS)).max(REVIEW_CHECKS.length),
  note: z.string().trim().max(800).default(""),
}).strict().superRefine((v, ctx) => {
  if (v.decision === "accepted" && !REVIEW_CHECKS.every(c => v.checks.includes(c)))
    ctx.addIssue({ code: "custom", message: "all_checks_required" });
});
export type CreativeProduct = { id: string; title: string; cover_url: string; price_htg: number; has_variants: boolean };
export function cataloguePrice(settings: CreativeSettings, product: CreativeProduct): string | null {
  if (!settings.afficher_prix) return null;
  // No native USD catalogue field exists. Checkout FX is NOT an advertising price.
  if (settings.audience_cible !== "haiti") throw new Error("native_usd_unavailable");
  if (product.has_variants) throw new Error("variant_price_required");
  if (!Number.isSafeInteger(product.price_htg) || product.price_htg < 0) throw new Error("invalid_catalogue_price");
  return new Intl.NumberFormat("fr-HT", { maximumFractionDigits: 0 }).format(product.price_htg) + " HTG";
}
export function resolvedProfile(s: CreativeSettings): Exclude<CreativeSettings["profil_personnages"], "auto"> {
  if (s.produit_seul || s.profil_personnages === "aucun") return "aucun";
  if (s.profil_personnages !== "auto") return s.profil_personnages;
  if (s.secteur === "cosmetique") return s.cible === "ouverte" ? "jeune_adulte" : s.cible;
  if (s.secteur === "alimentation") return "famille";
  if (s.secteur === "b2b") return "entrepreneur";
  if (s.secteur === "electronique") return s.objectif === "vente" ? "professionnel" : "jeune_adulte";
  return s.objectif === "notoriete" && s.audience_cible !== "haiti" ? "jeune_adulte" : "professionnel";
}
export const NEGATIVE_PROMPT = [
  "caricature, exaggerated features, racial stereotypes",
  "colorism, lighter skin associated with luxury, darker skin associated with low value, whitewashing",
  "poverty, dilapidation, unsanitary environments, misery, mandatory rural folklore",
  "identifiable real people, celebrities, lookalikes",
  "advertising text, letters, headlines, CTA, prices, invented claims, watermarks",
  "product deformation, changed shape, changed colors, altered logos, altered packaging, duplicate product",
].join("; ");
const contexts: Record<Audience, string> = {
  haiti: "Contemporary Haitian urban commercial setting, Cap-Haitien or Port-au-Prince; modern local architecture.",
  diaspora: "Contemporary Haitian diaspora commercial context in the selected market.",
  haiti_diaspora: "Clear Haitian identity, international campaign art direction, neutral premium backdrop.",
  international: "International contemporary commercial context; Haitian cultural presence where relevant.",
};
const markets = { usa: "United States: Miami, New York or Boston", canada: "Canada: Montreal", france: "France: Ile-de-France", caraibes: "Caribbean: Antilles or Dominican Republic" };
const profiles = { femme: "adult woman", homme: "adult man", couple: "adult couple", famille: "family in a natural everyday setting", entrepreneur: "entrepreneur", professionnel: "working professional", jeune_adulte: "young adult", aucun: "" };
const art = { auto: "modern, premium, refined", premium: "premium editorial", moderne: "contemporary", minimaliste: "minimalist", luxe: "elegant luxury", tech: "precise technological", chaleureux: "warm and welcoming", "énergique": "energetic" };
const objectives = { notoriete: "brand awareness", vente: "product discovery and purchase", promo: "seller-supplied promotion; do not invent offers", lancement: "product launch" };
export type CreativePrompt = { positive: string; negative: string; ruleVersion: string; format: CreativeSettings["format"] };
/** Controlled enums only: no seller copy, price, names or raw catalogue text enter the image engine. */
export function buildCreativePrompt(settings: CreativeSettings): CreativePrompt {
  const s = settingsSchema.parse(settings), profile = resolvedProfile(s);
  const human = profile === "aucun" ? "Empty commercial backdrop, clean unobstructed composition." :
    (s.audience_cible === "international" ? "Open natural diversity, including Black Haitian representation where relevant. " :
      "Black Haitian representation with naturally varied skin tones, genders and ages appropriate to the audience. ") +
    profiles[profile] + ". Contemporary clothing; varied natural hair, braids, locks or short cuts; realistic professional photography.";
  const positive = [
    "1. PRODUCT FIDELITY: Generate a background only. Zabelie composites the original catalogue photograph unchanged; leave its placement empty. Never invent, redraw, recolor or reproduce the advertised product, logo or packaging.",
    "2. NON-NEGOTIABLE: Professional respectful commercial imagery; preserve authenticity and dignity. All exclusions in the negative prompt override stylistic preferences. Generate no lettering or advertising typography.",
    "3. AUDIENCE: " + contexts[s.audience_cible] + (s.marche_diaspora && ["diaspora", "haiti_diaspora"].includes(s.audience_cible) ? " Market: " + markets[s.marche_diaspora] + "." : ""),
    "4. OBJECTIVE: " + objectives[s.objectif] + ".",
    "5. COMPOSITION: " + human,
    "6. CULTURAL CONTEXT: Contemporary shops, homes, urban spaces or offices only when useful to the message; subtle architectural or color references, never obligatory decorative symbols.",
    "7. ART DIRECTION: " + art[s.direction_artistique] + "; campaign-quality photographic lighting.",
    "8. FORMAT: Final composition " + s.format + ". Keep essential background details within the central safe area.",
    "9. OVERLAY SPACE: Keep upper 35% quiet for a headline, lower 20% quiet for CTA and verified catalogue price; reserve central 45% for the original product photograph.",
  ].join("\n");
  return { positive, negative: NEGATIVE_PROMPT + (profile === "aucun" ? "; people, human figures, faces, bodies, silhouettes" : ""), ruleVersion: CREATIVE_RULE_VERSION, format: s.format };
}
export type CreativeJob = {
  id: string; product_id: string; settings: CreativeSettings; copies: AdCopy[];
  product: CreativeProduct; price_label: string | null; status: string;
  decision: "accepted" | "rejected" | null; created_at: string; rule_version: string;
  asset_ready: boolean; error_code: string | null;
};
