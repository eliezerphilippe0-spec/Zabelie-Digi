/**
 * RÈGLE DES SEUILS de l'accueil — accueil premium, Phase 3 (brief §4.3).
 *
 * La sélection principale montre les offres dès le premier produit (demande
 * du porteur du 2026-09-05). Les seuils ci-dessous gardent les sections
 * secondaires : une
 * rangée de produits ne s'affiche que si elle a de quoi remplir une ligne.
 * Sous le seuil, elle ne montre pas un titre au-dessus de deux cartes — elle
 * s'efface. Ce n'est pas une décoration : avec trois produits publiés (mesuré
 * le 2026-09-04), l'accueil montrait le MÊME produit dans quatre rangées, et
 * se lisait comme une boutique vide qui insiste.
 *
 * ⚠️ Le seuil desktop ne peut pas se décider au serveur (pas de viewport) :
 * il s'applique en CSS. Une rangée de 4 ou 5 produits est rendue et masquée
 * au-delà de `lg` (`lg:hidden`) — six colonnes à moitié pleines se lisent
 * comme un rayon en rupture.
 *
 * Éprouvé par `tests/home-premium-structure.test.ts` (connu-positif ET
 * connu-négatif, et les mutations qui déplacent chaque seuil).
 */
import type { I18nKey } from "@/lib/i18n";
import { isService, type ProductKind } from "@/lib/product-kind";

/** Une rangée mobile : deux colonnes, deux lignes pleines. */
export const SEUIL_RANGEE = 4;
/** Une rangée desktop : six colonnes, une ligne pleine. */
export const SEUIL_RANGEE_DESKTOP = 6;
/** « Meilleurs vendeurs » : trois vendeurs ayant chacun au moins une vente PAYÉE. */
export const SEUIL_VENDEURS = 3;

/**
 * « Explorer les offres » : deux rubriques au moins. Mesuré le 2026-11-28 sur
 * zabelie.com : avec une seule rubrique, la rangée n'offrait qu'une pastille,
 * qui menait au même contenu que « Tout voir ». Sur mobile, cette rangée tient
 * lieu de barre de rubriques (masquée sur l'accueil, `app/home-discovery.css`) ;
 * sans elle, le catalogue reste atteint par le bouton de la bannière, « Tout
 * voir » de la sélection et « Rayons » dans la barre du bas.
 */
export const SEUIL_RUBRIQUES = 2;

export function rangeeRubriquesVisible(nombre: number): boolean {
  return nombre >= SEUIL_RUBRIQUES;
}

export function rangeeVisible(nombre: number, primary = false): boolean {
  return primary ? nombre > 0 : nombre >= SEUIL_RANGEE;
}

/**
 * CATALOGUE QUI DÉMARRE : de 1 à `SEUIL_RANGEE - 1` offres publiques. La
 * sélection principale les montre (demande du porteur du 2026-09-05), mais
 * une offre seule ne se présente pas comme un rayon plein : la rangée le dit
 * et renvoie vers `/vendre`. À 0, c'est l'état vide de la page qui parle ;
 * à partir du seuil, plus rien.
 */
export function catalogueDemarre(nombre: number): boolean {
  return nombre > 0 && nombre < SEUIL_RANGEE;
}

/**
 * TITRE DE LA SÉLECTION PRINCIPALE, selon ce qu'elle contient vraiment.
 * La rangée prend toutes les offres, tous types confondus : mesuré le
 * 2026-11-28 sur zabelie.com, un seul service s'affichait sous « Produits ».
 * Services seuls → « Services » ; aucun service → « Produits » (fichiers et
 * objets physiques sont des produits) ; mélange → « Offres ». Le type se lit
 * par `isService`, jamais par un littéral (`tests/product-kind-discipline`).
 */
export function titreSelection(items: readonly { kind: ProductKind; id?: string }[]): I18nKey {
  const services = items.filter((p) => isService(p.kind, p.id)).length;
  if (items.length > 0 && services === items.length) return "home.selection.services";
  if (items.length > 0 && services === 0) return "home.products";
  return "home.selection.offers";
}

/** Classes à poser sur la section : masquée au-delà de `lg` sous six items. */
export function classesRangee(nombre: number, primary = false): string {
  return primary || nombre >= SEUIL_RANGEE_DESKTOP ? "" : "lg:hidden";
}

/**
 * PREUVE SOCIALE du hero (chantier design, Phase 3.4, V-27 A15) : le nombre de
 * vendeurs qui ont une offre publiée parmi celles que charge l'accueil. C'est un
 * PLANCHER, jamais un chiffre gonflé : l'accueil ne charge que les 60 offres les
 * plus récentes (`getPublishedProducts`). Sous `SEUIL_VENDEURS`, rien : un
 * « 1 vendeur » se lirait comme un aveu, pas comme une preuve. Pas de ville :
 * aucun vendeur n'a déclaré de zone (mesuré le 2026-11-06).
 */
export function preuveVendeurs(nombre: number): number | null {
  return nombre >= SEUIL_VENDEURS ? nombre : null;
}

export type VendeurCompte = { ventesPayees: number };

/**
 * Les vendeurs affichables : ceux qui ont au moins UNE vente payée — pas un
 * `sales_count`, qui est un compteur applicatif, mais une commande `paid`.
 * La section ne s'affiche que s'il en reste au moins SEUIL_VENDEURS.
 */
export function vendeursAffichables<T extends VendeurCompte>(vendeurs: T[]): T[] {
  const avecVente = vendeurs.filter((v) => v.ventesPayees > 0);
  return avecVente.length >= SEUIL_VENDEURS ? avecVente : [];
}

/**
 * Titre d'une carte : jamais une URL brute, jamais une chaîne vide. Un titre
 * absent tombe sur le libellé neutre (« Produit »), et le manque est
 * JOURNALISÉ — en production aussi : c'est un défaut de données à corriger,
 * et le journal Vercel est le seul endroit où il se lit (règle du dépôt :
 * l'absence de signal doit être un signal). Les cartes de la Phase 4 passent
 * par ici.
 */
export function titreCarte(
  titre: string | null | undefined,
  repli: string,
  journal: (m: string) => void = (m) => console.warn(m),
  identifiant = "?"
): string {
  const propre = (titre ?? "").trim();
  if (propre === "" || /^\/(produit|catalogue)\b/.test(propre) || /^https?:\/\//.test(propre)) {
    journal(`[accueil] carte ${identifiant} sans titre exploitable (« ${propre} ») — repli « ${repli} »`);
    return repli;
  }
  return propre;
}

/** Allocate visible rows in display order. Hidden rows consume no products.
 * Product IDs keep distinct sellers' offers separate, even with identical titles.
 * Six items per secondary row keeps allocation identical across screen sizes.
 */
export function allocateHomeRows<T extends { id: string }>(
  rows: { key: string; items: readonly T[]; limit: number; primary?: boolean }[],
  reserved: readonly string[] = [],
): Record<string, T[]> {
  const seen = new Set(reserved);
  const result: Record<string, T[]> = {};
  for (const row of rows) {
    const local = new Set(seen);
    const items: T[] = [];
    for (const item of row.items) {
      if (items.length >= row.limit) break;
      if (!item.id || local.has(item.id)) continue;
      local.add(item.id);
      items.push(item);
    }
    const visible = row.primary ? items.length > 0 : items.length >= SEUIL_RANGEE_DESKTOP;
    result[row.key] = visible ? items : [];
    if (visible) for (const item of items) seen.add(item.id);
  }
  return result;
}
