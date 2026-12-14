import type { ProductView } from "./products";
import { cleMot, contientSujetIA, sujetIA, variantesRecherche } from "./recherche-synonymes";
import { jourHaiti } from "./boutik-visites-calcul";

export type Apercu = Pick<ProductView, "slug" | "title" | "category" | "creator" | "priceHTG" | "kind"> & { href: string };

export function apercus(produits: ProductView[], discovery: boolean): Apercu[] {
  return produits.map(({ slug, title, category, creator, priceHTG, kind }) => ({
    slug, title, category, creator, priceHTG, kind,
    href: (discovery ? "/decouvrir/" : "/produit/") + encodeURIComponent(slug),
  }));
}

function mots(texte: string) {
  return cleMot(texte).split(/[^\p{L}\p{N}]+/u).filter(m => m.length > 1);
}

/** Calcul borné aux offres que cette page a déjà le droit de montrer.
 * La saisie ne part sur le réseau qu’à la soumission du formulaire. */
export function suggerer(texte: string, choix: Apercu[]) {
  const q = cleMot(texte);
  if (!choix.length || q.length < 2 || q.length > 100) return [];
  const variantes = variantesRecherche(q).map(mots).filter(v => v.length > 0);
  const ia = sujetIA(q);
  return choix.flatMap(p => {
    const titre = cleMot(p.title);
    if (ia) return contientSujetIA([p.title, p.category, p.creator].join(" ")) ? [{ p, score: titre.includes(q) ? 0 : 1 }] : [];
    const index = mots([p.title, p.category, p.creator].join(" "));
    const rang = variantes.findIndex(v => v.every(m => index.some(t => t.startsWith(m))));
    if (!titre.includes(q) && rang < 0) return [];
    const score = titre.startsWith(q) ? 0 : titre.includes(q) ? 1 : rang === 0 ? 2 : 3;
    return [{ p, score }];
  }).sort((a,b) => a.score - b.score).slice(0, 4).map(r => r.p);
}

/** Rien n’est déduit d’un prix ancien ni d’un titre fourni par le navigateur.
 * Les slugs consultés sont rapprochés des seuls articles publics disponibles. */
export function selonConsultations(offres: Apercu[], historique: { slug: string }[]) {
  const vus = new Set(historique.map(h => h.slug));
  const references = [...vus].slice(0, 5).map(s => offres.find(p => p.slug === s)).filter(p => !!p);
  const classes = offres.filter(p => !vus.has(p.slug)).flatMap(p => {
    const poids = references.map((ref, i) => {
      const memeRayon = Boolean(p.category && ref.category === p.category);
      const memeType = p.kind === ref.kind;
      const termes = mots(ref.title).filter(m => m.length >= 5);
      const commun = mots(p.title).some(m => termes.includes(m));
      const valeur = (memeRayon ? 12 : 0) + (commun ? 6 : 0) + (memeType ? 3 : 0);
      return { score: valeur * (6 - i), motif: memeRayon ? "category" : commun ? "topic" : "kind" };
    });
    const meilleur = poids.sort((a, b) => b.score - a.score)[0];
    return meilleur?.score ? [{ p, motif: meilleur.motif, score: poids.reduce((s, v) => s + v.score, 0) }] : [];
  });
  return classes.sort((a,b) => b.score - a.score).slice(0, 6);
}

// La date haïtienne change l’intention éditoriale, jamais les prix.
const themes = {
  school: /ecole|scolaire|rentr[eé]e|kaye|lekol|study|school|escolar|universit|cartable|cahier|sac a dos|backpack|mochila|papeterie/,
  gifts: /cadeau|fet |fete|kado|regalo|gift|noel|navidad|christmas|bijou|jewelry|parfum|jouet|artisanat|musique|music|mizik|photo|foto/,
  projects: /formation|cours|aprann|mentorat|course|curso|education|business|negos|negocio|entreprise|design|carriere|marketing|travay|trabajo|career/,
};
export type Saison = keyof typeof themes;
export function saison(date: Date): Saison {
  const mois = Number(jourHaiti(date).slice(5, 7));
  if (mois >= 8 && mois <= 10) return "school";
  return mois >= 11 || mois === 2 || mois === 5 || mois === 6 ? "gifts" : "projects";
}

export function selectionSaison(produits: ProductView[], theme: Saison) {
  return produits.filter(p => themes[theme].test(cleMot(p.category + " " + p.title)));
}
