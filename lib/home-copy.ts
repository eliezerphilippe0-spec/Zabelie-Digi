import type { Lang } from "./i18n";

const fr = {
  here: "Pour moi", relative: "Pour un proche", choose: "Choisir une commune",
  all: "Toute la zone", objects: "Voir les articles", guide: "Comment ça marche ?",
  hint: "Choisissez la commune de votre proche. Le vendeur organise la remise. Confirmez avec lui les frais éventuels.",
  return: "Mes raccourcis", offer: "Voir l’offre",
  handover: "Vérifiez le lieu, la date et les frais de remise avec le vendeur.",
};
export type HomeCopy = typeof fr;
export const HOME_COPY: Record<Lang, HomeCopy> = {
  fr,
  ht: {
    here: "Pou mwen", relative: "Pou yon pwòch", choose: "Chwazi yon komin",
    all: "Tout zòn nan", objects: "Gade atik yo", guide: "Ki jan sa mache ?",
    hint: "Chwazi komin kote pwòch ou a rete a. Se vandè a ki òganize remiz la. Mande l si gen frè pou peye.",
    return: "Rakousi mwen yo", offer: "Gade òf la",
    handover: "Tcheke kote a, dat la ak frè remiz la avèk vandè a.",
  },
  en: {
    here: "For me", relative: "For a loved one", choose: "Choose a municipality",
    all: "Entire area", objects: "See items", guide: "How does it work?",
    hint: "Choose your recipient’s municipality. The seller arranges handover. Check any fees with them.",
    return: "My shortcuts", offer: "View offer",
    handover: "Confirm the handover location, date and fees with the seller.",
  },
  es: {
    here: "Para mí", relative: "Para un familiar", choose: "Elegir un municipio",
    all: "Toda la zona", objects: "Ver artículos", guide: "¿Cómo funciona?",
    hint: "Elige el municipio de tu familiar. El vendedor organiza la entrega. Confirma los gastos con él.",
    return: "Mis accesos directos", offer: "Ver oferta",
    handover: "Confirma el lugar, la fecha y los gastos de entrega con el vendedor.",
  },
};
