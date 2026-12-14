import type { ShoppingIntent } from "@/lib/shopping-ai";
import { KIND_FILE, KIND_PHYSICAL, KIND_SERVICE } from "@/lib/product-kind";
import { cleMot, sujetIA } from "@/lib/recherche-synonymes";

/** Analyse locale. Les noms de lieux restent du texte à valider par le serveur. */
export const OCCASIONS = ["birthday", "school", "wedding", "holiday"] as const;
export type Occasion = typeof OCCASIONS[number];

export function estOccasion(value: string): value is Occasion {
  return OCCASIONS.some((o) => o === value);
}

const motifs: Record<Occasion, RegExp> = {
  birthday: /(?<!\p{L})(?:anniversaire|aniv[eè]s[eè]|birthday|cumplea[nñ]os)(?!\p{L})/iu,
  school: /(?<!\p{L})(?:rentr[eé]e(?: scolaire)?|rantre lek[oò]l|retou lek[oò]l|back[ -]to[ -]school|(?:vuelta|regreso) a (?:clases|la escuela))(?!\p{L})/iu,
  wedding: /(?<!\p{L})(?:mariage|maryaj|wedding|boda)(?!\p{L})/iu,
  holiday: /(?<!\p{L})(?:no[eë]l|n[wò]?[eè]l|christmas|navidad)(?!\p{L})/iu,
};

// Un modèle de téléphone, un quartier numéroté ou une année ne sont pas un budget.
// Une réponse composée uniquement de chiffres est admise après la question HTG.
const montant = String.raw`(?:\d{1,3}(?:[ ,.\u00a0\u202f]\d{3}){1,3}|\d{1,10})`;
const devise = "htg|gourdes?|goud|gourdas?";
const argent = new RegExp(
  "(?<![\\p{L}\\d.,+\\-])(?:(?:" + devise + ")\\s*(" + montant + ")|(" + montant + ")\\s*(?:" + devise + "))(?![\\p{L}\\d]|[.,]\\d)", "giu"
);
const autreDevise = /(?<!\p{L})(?:usd|cad|eur|euros?|dollars?|d[oó]lares?|d[oò]la|pesos?|gbp|dop|brl|mxn)(?!\p{L})|[$€£]/iu;

export type AlertePhrase = "currency" | "amount" | "sensitive" | "ambiguous" | "localiteInconnue";
type Lecture = { intent: ShoppingIntent; alerte?: AlertePhrase };

export function lireBudget(phrase: string, precedent: ShoppingIntent) {
  const chiffres = new RegExp("^" + montant + "$", "u").test(phrase);
  const sommes = [...phrase.matchAll(argent)];
  const reponse = chiffres && precedent.query && precedent.budgetHtg === null;
  const brut = reponse ? phrase : sommes[0]?.[1] ?? sommes[0]?.[2];
  if (autreDevise.test(phrase)) return { budget: null, alerte: "currency" as const };
  if (!brut && !/(?<!\p{L})(?:htg|gourdes?|goud|gourdas?)(?!\p{L})/iu.test(phrase)) {
    return { budget: precedent.budgetHtg };
  }
  const avant = phrase.slice(0, sommes[0]?.index ?? 0);
  const valeur = Number(brut?.replace(/\D/g, ""));
  const strict = /(?<!\p{L})(?:moins de|anba|under|less than|menos de)\s*$/iu.test(avant);
  if (!Number.isSafeInteger(valeur) || valeur > 2_147_483_647 || (strict && valeur === 0) || sommes.length > 1 || /(?:\d|[+−-])\s*$/u.test(avant)) {
    return { budget: null, alerte: "amount" as const };
  }
  // Le catalogue compare en gourdes entières avec un plafond inclusif.
  return { budget: strict ? valeur - 1 : valeur, expression: reponse ? phrase : sommes[0]?.[0] };
}

export function contientCoordonnees(texte: string): boolean {
  return /@|https?:\/\/|(?:\+509|t[eé]l(?:[eé]phone)?|whatsapp|rele|call|llama)[\s:.-]*(?:\d[\s.-]*){8,}/iu.test(texte);
}

function nettoyer(texte: string) {
  return texte.replace(/^[\s,.:;!?-]+|[\s,.:;!?-]+$/gu, "").replace(/\s+/gu, " ");
}

/** L'acheteur peut relire chaque champ avant de demander les offres. */
export function lirePhraseAchat(message: string, precedent: ShoppingIntent, communes: readonly string[] = []): Lecture {
  const texte = message.normalize("NFC").trim().slice(0, 1000);
  if (contientCoordonnees(texte)) return { intent: precedent, alerte: "sensitive" };
  const { budget, alerte, expression } = lireBudget(texte, precedent);
  if (alerte) return { intent: { ...precedent, budgetHtg: null }, alerte };
  const intent = { ...precedent, budgetHtg: budget };
  let reste = texte;
  if (expression) {
    const debut = texte.indexOf(expression);
    const avant = texte.slice(0, debut).replace(/(?<!\p{L})(?:(?:budget|bidj[eè]|presupuesto)(?:\s+(?:maximum|max|m se|est))?(?:\s+de)?|(?:à )?moins de|jusqu['’]à|maximum|max|ki pa depase|pa plis pase|anba|up to|under|less than|at most|hasta|(?:por )?menos de|por|pour|for|pou|à)[\s,:]*$/iu, "");
    reste = nettoyer(avant + " " + texte.slice(debut + expression.length).replace(/^\s*(?:maximum|max|au plus|or less|o menos)(?!\p{L})/iu, ""));
  }
  if (!reste) return { intent };
  const occasions = OCCASIONS.filter((o) => motifs[o].test(reste));
  if (occasions.length > 1) return { intent: { ...intent, occasion: null }, alerte: "ambiguous" };
  if (occasions.length === 1) {
    intent.occasion = occasions[0];
    const occurrence = reste.match(motifs[occasions[0]])!;
    const avant = reste.slice(0, occurrence.index).replace(/(?:(?:pour|pou|for|para|de|d['’])\s*)?(?:la |un |une |l['’]|yon |a |the |el |una )?$/iu, "");
    reste = nettoyer(avant + " " + reste.slice((occurrence.index ?? 0) + occurrence[0].length));
  }
  // « en », « in » et « nan » introduisent aussi une spécialité. On les
  // vérifie avec les communes déjà chargées, sans envoyer la phrase.
  const prefixes = [...reste.matchAll(/(?<!\p{L})(?:à|près de|dans la commune de|nan|b[oò] kote|in|near|en|cerca de)\s+(?!(?:huile|dos|eau|caf[eé]|main|gaz|m[eé]tal|bois|cuir)(?!\p{L}))/giu)];
  const lieux = prefixes.filter((prefixe, i) => {
    if (!/^(?:en|in|nan)\s/iu.test(prefixe[0])) return true;
    const lieu = reste.slice(prefixe.index + prefixe[0].length, prefixes[i + 1]?.index)
      .split(/[,;.!?]|\s+(?:pour|pou|for|para)\s+/iu)[0].trim();
    if (sujetIA(lieu) || /^(?:informatique|ligne|anglais|français|créole|espagnol)$/iu.test(lieu)) return false;
    return !communes.length || communes.some(c => cleMot(lieu) === cleMot(c) || cleMot(lieu).startsWith(cleMot(c) + " "));
  });
  if (lieux.length > 1) return { intent: { ...intent, location: "" }, alerte: "localiteInconnue" };
  const lieu = lieux.at(-1);
  if (lieu) {
    const apres = reste.slice(lieu.index + lieu[0].length);
    const nom = apres.split(/[,;.!?]|\s+(?:pour|pou|for|para)\s+/iu)[0].trim();
    if (nom) {
      intent.location = nom.slice(0, 120);
      reste = nettoyer(reste.slice(0, lieu.index) + " " + apres.slice(nom.length));
    }
  }
  const usage = reste.match(/(?:^|\s)(?:pour|pou|for|para)\s+(.+)$/iu);
  if (usage) {
    intent.need = nettoyer(usage[1]).slice(0, 300);
    reste = nettoyer(reste.slice(0, usage.index));
  }
  reste = reste.replace(/^(?:je (?:cherche|veux|voudrais|souhaite)|cherche|j['’]ai besoin d[e’']|mwen (?:bezwen|vle|ap ch[eè]che)|m ap ch[eè]che|i (?:need|want|am looking for)|i['’]m looking for|(?:yo )?(?:busco|necesito|quiero))\s*/iu, "")
    .replace(/^(?:un|une|des|le|la|les|yon|a|an|the|una|unos|unas|el)\s+/iu, "");
  if (/(?<!\p{L})(?:fichier|fichye|digital file|archivo digital)(?!\p{L})/iu.test(reste)) intent.kind = KIND_FILE;
  if (/(?<!\p{L})(?:prestation|service|s[eè]vis|servicio)(?!\p{L})/iu.test(reste)) intent.kind = KIND_SERVICE;
  if (/(?<!\p{L})(?:objet|produit physique|pwodwi fizik|physical item|producto f[ií]sico)(?!\p{L})/iu.test(reste)) intent.kind = KIND_PHYSICAL;
  reste = nettoyer(reste);
  if (reste) intent.query = reste.slice(0, 160);
  return { intent };
}

// Le modèle aide à reformuler un besoin. Les contraintes vérifiables restent
// celles de la saisie. Une commune ajoutée par le modèle n'est jamais résolue.
export function bornerExtraction(precedent: ShoppingIntent, texte: string, modele: ShoppingIntent): ShoppingIntent {
  const { intent } = lirePhraseAchat(texte, precedent);
  return {
    ...modele,
    query: modele.query || intent.query,
    need: intent.need || modele.need,
    location: intent.location,
    budgetHtg: intent.budgetHtg,
    kind: intent.kind ?? modele.kind,
    occasion: intent.occasion,
  };
}
