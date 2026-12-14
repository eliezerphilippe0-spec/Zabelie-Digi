import type { Lang } from "./i18n";
import type { PublishFields } from "./publish-draft";
import { KIND_PHYSICAL, isService } from "./product-kind";
import { availabilityNeedsReview, nextAvailabilityIsCurrent, VALIDITE_DISPONIBILITE } from "./product-commitments";

export type OffreEnSaisie = Pick<PublishFields, "title" | "description" | "priceHTG"> & (
  | Pick<PublishFields, "kind" | "serviceIncludes" | "deliveryDays">
  | { kind: typeof KIND_PHYSICAL; photo: boolean; etat: string; quantity: string;
      variants: { label: string; priceHTG: string; quantity: string }[] | null }
);

const fr = {
  titre: "Avant de publier",
  description: "Précisez ce que l’acheteur recevra et les limites de l’offre.",
  photo: "Choisissez une photo nette de l’article proposé.",
  etat: "Indiquez l’état de l’article et les défauts éventuels.",
  stock: "Vérifiez le prix et le stock de chaque option. Une option sans stock ne sera pas disponible.",
  remise: "Sur le brouillon, précisez les communes desservies, les frais et le délai de remise.",
  prix: "Vérifiez le prix en gourdes. Saisissez 0 uniquement pour une offre gratuite.",
  delai: "Indiquez le délai en jours. Le jour même correspond à 0.",
  contenu: "Détaillez les travaux inclus, un par ligne.",
  prestation: "Précisez la durée et le format de la prestation. Ajoutez un exemple et un créneau au brouillon.",
  numerique: "Sur le brouillon, ajoutez le fichier et un aperçu. Précisez le format, la taille, la compatibilité et les droits d’usage.",
  revalider: "Disponibilité à vérifier",
  date: "Prochaine vérification avant le",
  creneau: "Le créneau annoncé est passé. Remplacez ou effacez la date.",
  frais: "Si les frais varient, indiquez les zones concernées et confirmez le montant avec l’acheteur avant la commande.",
  delaiManquant: "Indiquez le délai que vous pouvez tenir.",
  zone: "Le lieu de la boutique ne garantit pas la remise dans cette zone. Vérifiez les conditions de chaque offre.",
  rayons: "Rayons de la boutique",
};
export const qualiteOffre: Record<Lang, typeof fr> = {
  fr,
  ht: {
    titre: "Anvan ou pibliye",
    description: "Di sa achtè a ap resevwa ak sa òf la pa kouvri.",
    photo: "Chwazi yon foto klè ki montre atik w ap vann nan.",
    etat: "Di nan ki eta atik la ye ak ki defo li genyen.",
    stock: "Verifye pri ak kantite pou chak opsyon. Yon opsyon ki pa gen estòk pap disponib.",
    remise: "Nan bouyon an, presize komin ou sèvi yo, frè yo ak delè pou remèt atik la.",
    prix: "Verifye pri a an goud. Mete 0 sèlman si òf la gratis.",
    delai: "Bay delè a an jou. Mete 0 pou menm jou a.",
    contenu: "Mete chak travay ki ladan l sou yon liy apa.",
    prestation: "Di konbyen tan sèvis la dire ak kijan l ap fèt. Ajoute yon egzanp ak yon dat nan bouyon an.",
    numerique: "Mete fichye a ak yon apèsi nan bouyon an. Bay fòma, gwosè, konpatibilite ak dwa pou sèvi avè l.",
    revalider: "Verifye disponiblite a",
    date: "Pwochen verifikasyon an dwe fèt anvan",
    creneau: "Dat ou te bay la pase. Chanje l oswa efase l.",
    frais: "Si frè yo varye, di nan ki zòn epi konfime montan an ak achtè a anvan kòmand lan.",
    delaiManquant: "Di konbyen tan w ap bezwen.",
    zone: "Kote boutik la ye a pa garanti ou ka resevwa atik la nan zòn sa a. Verifye kondisyon chak òf.",
    rayons: "Kategori boutik la",
  },
  en: {
    titre: "Before you publish",
    description: "Explain what the buyer will receive and what the offer excludes.",
    photo: "Choose a clear photo of the actual item.",
    etat: "Describe the condition and any defects.",
    stock: "Check each option’s price and stock. Options with no stock will be unavailable.",
    remise: "In your draft, list the areas you serve, fees and handover time.",
    prix: "Check the price in gourdes. Enter 0 only for a free offer.",
    delai: "Enter the number of days you need. Use 0 for the same day.",
    contenu: "List the work included, one item per line.",
    prestation: "Explain the duration and format of the service. Add a sample and an available date to your draft.",
    numerique: "Add the file and a preview to your draft. Specify format, size, compatibility and usage rights.",
    revalider: "Check availability",
    date: "Next check due by",
    creneau: "The listed date has passed. Change or remove it.",
    frais: "If fees vary, list the areas and agree on the cost with the buyer before they order.",
    delaiManquant: "Specify how much time you need.",
    zone: "The shop location does not guarantee handover in that area. Check each listing’s terms.",
    rayons: "Shop categories",
  },
  es: {
    titre: "Antes de publicar",
    description: "Explica qué recibirá el comprador y qué queda fuera de la oferta.",
    photo: "Elige una foto clara del artículo que vendes.",
    etat: "Indica en qué estado se encuentra y si tiene defectos.",
    stock: "Revisa el precio y las existencias de cada opción. Las opciones sin existencias no estarán disponibles.",
    remise: "En el borrador, indica las zonas que atiendes, los gastos y el plazo de entrega.",
    prix: "Revisa el precio en gourdes. Introduce 0 solo si la oferta es gratuita.",
    delai: "Indica el plazo en días. Usa 0 para el mismo día.",
    contenu: "Detalla las tareas incluidas, una por línea.",
    prestation: "Indica la duración y el formato del servicio. Añade un ejemplo y una fecha disponible al borrador.",
    numerique: "Añade el archivo y una vista previa al borrador. Indica formato, tamaño, compatibilidad y derechos de uso.",
    revalider: "Revisar disponibilidad",
    date: "Próxima revisión antes del",
    creneau: "La fecha indicada ya pasó. Cámbiala o bórrala.",
    frais: "Si los gastos varían, indica las zonas y confirma el importe con el comprador antes del pedido.",
    delaiManquant: "Indica el plazo que puedes cumplir.",
    zone: "La ubicación de la tienda no garantiza la entrega en esa zona. Consulta las condiciones de cada oferta.",
    rayons: "Categorías de la tienda",
  },
};

function entier(valeur: string, min: number) {
  return valeur.trim() !== "" && Number.isSafeInteger(Number(valeur)) && Number(valeur) >= min;
}

/** Indications locales au vendeur. Aucun score ni condition de publication. */
export function pointsAVerifier(p: OffreEnSaisie) {
  const points: (keyof typeof fr)[] = [];
  if (!p.description.trim() || p.description.trim().toLowerCase() === p.title.trim().toLowerCase()) points.push("description");
  if (p.kind === KIND_PHYSICAL) {
    if (!p.photo) points.push("photo");
    if (!p.etat) points.push("etat");
    const incomplet = p.variants
      ? !p.variants.length || p.variants.some(v => !v.label.trim() || !entier(v.priceHTG || p.priceHTG, 1) || !entier(v.quantity, 1))
      : !entier(p.priceHTG, 1) || !entier(p.quantity, 1);
    if (incomplet) points.push("stock");
    points.push("remise");
  } else {
    if (!entier(p.priceHTG, 0)) points.push("prix");
    if (isService(p.kind)) {
      if (!p.serviceIncludes.trim()) points.push("contenu");
      if (!entier(p.deliveryDays, 0) || Number(p.deliveryDays) > 365) points.push("delai");
      points.push("prestation");
    } else points.push("numerique");
  }
  return points;
}

export function revisionOffre(confirmation: string | null, creneau: string | null, maintenant = Date.now()) {
  if (!confirmation || availabilityNeedsReview(confirmation, maintenant)) return null;
  if (creneau && !nextAvailabilityIsCurrent(creneau, maintenant)) return null;
  return Date.parse(confirmation) + VALIDITE_DISPONIBILITE;
}
