import type { Lang } from "@/lib/i18n";

export const MAX_COMPARAISON = 3;

export type OffreComparable = {
  id: string;
  href: string;
  titre: string;
  prix: number;
  vendeur: string;
  type: string | null;
  description: string;
  note: number | null;
  avis: number;
  delai: number | null;
  inclus: string[];
  approchante: boolean;
};

// Une autre référence du même vendeur peut porter exactement le même titre.
export function choisirOffre(ids: string[], id: string): string[] {
  if (ids.includes(id)) return ids.filter((courant) => courant !== id);
  return ids.length < MAX_COMPARAISON ? [...ids, id] : ids;
}

// Une navigation ou un rafraîchissement peut rendre une référence introuvable.
export function offresChoisies(offres: OffreComparable[], ids: string[]) {
  return ids.flatMap((id) => offres.find((offre) => offre.id === id) ?? []);
}

const libelles = {
  fr: {
    comparer: "Comparer", titre: "Comparer les offres", encore: "Choisissez une autre offre.",
    effacer: "Effacer", fermer: "Fermer", retirer: "Retirer le filtre",
    prix: "Prix affiché", vendeur: "Vendeur", type: "Type d’offre", description: "Description",
    note: "Note sur 5 (nombre d’avis)", delai: "Délai annoncé en jours", inclus: "Prestations incluses",
    approchante: "Résultat approchant", absent: "Non indiqué",
  },
  ht: {
    comparer: "Konpare", titre: "Konpare òf yo", encore: "Chwazi yon lòt òf.",
    effacer: "Efase", fermer: "Fèmen", retirer: "Retire filtè a",
    prix: "Pri ki afiche", vendeur: "Vandè", type: "Kalite òf", description: "Deskripsyon",
    note: "Nòt sou 5 (kantite opinyon)", delai: "Kantite jou vandè a anonse", inclus: "Sa sèvis la gen ladan l",
    approchante: "Rezilta ki sanble", absent: "Pa presize",
  },
  en: {
    comparer: "Compare", titre: "Compare offers", encore: "Choose another offer.",
    effacer: "Clear", fermer: "Close", retirer: "Remove filter",
    prix: "Listed price", vendeur: "Seller", type: "Offer type", description: "Description",
    note: "Rating out of 5 (reviews)", delai: "Estimated time in days", inclus: "Included services",
    approchante: "Similar result", absent: "Not specified",
  },
  es: {
    comparer: "Comparar", titre: "Comparar ofertas", encore: "Elige otra oferta.",
    effacer: "Borrar", fermer: "Cerrar", retirer: "Quitar filtro",
    prix: "Precio anunciado", vendeur: "Vendedor", type: "Tipo de oferta", description: "Descripción",
    note: "Puntuación sobre 5 (reseñas)", delai: "Plazo anunciado en días", inclus: "Servicios incluidos",
    approchante: "Resultado similar", absent: "Sin especificar",
  },
} satisfies Record<Lang, Record<string, string>>;

export type LibellesComparaison = typeof libelles.fr;

export function libellesComparaison(lang: Lang): LibellesComparaison {
  return libelles[lang];
}
