import type { Lang } from "@/lib/i18n";

type Libelles = {
  boutique: string;
  consulter: string;
  repartition: string;
  reponses: string;
  avisBoutique: string;
  avisProduit: string;
  disponibilites: string;
  confirmer: string;
  seuil: string;
};

export const reputationLibelles: Record<Lang, Libelles> = {
  fr: {
    boutique: "Avis et engagements de la boutique",
    consulter: "Voir les avis et engagements",
    repartition: "Répartition des notes",
    reponses: "Avis avec une réponse publique du vendeur",
    avisBoutique: "Le détail porte sur les avis récents des offres ci-dessous. La note de la boutique tient compte de toutes ses offres publiées.",
    avisProduit: "Ce détail porte sur les avis affichés ci-dessous.",
    disponibilites: "Disponibilités signalées par le vendeur",
    confirmer: "Les dates indiquent quand le vendeur a vérifié la disponibilité. Confirmez-la avec lui avant de commander.",
    seuil: "La note s’affiche à partir de {n} avis.",
  },
  ht: {
    boutique: "Avi ak angajman boutik la",
    consulter: "Gade avi ak angajman yo",
    repartition: "Kijan achtè yo bay nòt",
    reponses: "Avi kote vandè a bay yon repons piblik",
    avisBoutique: "Detay sa yo soti nan dènye avi sou òf ki anba yo. Nòt boutik la pran tout òf li pibliye yo an kont.",
    avisProduit: "Detay sa yo soti nan avi ki anba yo.",
    disponibilites: "Disponiblite vandè a anonse",
    confirmer: "Dat yo montre ki lè vandè a te verifye disponiblite a. Konfime sa avè l anvan ou kòmande.",
    seuil: "Nòt la parèt depi gen {n} avi.",
  },
  en: {
    boutique: "Shop reviews and commitments",
    consulter: "View reviews and commitments",
    repartition: "Rating breakdown",
    reponses: "Reviews with a public seller reply",
    avisBoutique: "This breakdown covers recent reviews of the listings below. The shop rating includes all its published listings.",
    avisProduit: "This breakdown covers the reviews shown below.",
    disponibilites: "Availability reported by the seller",
    confirmer: "Dates show when the seller checked availability. Confirm it with them before ordering.",
    seuil: "The rating appears after {n} reviews.",
  },
  es: {
    boutique: "Reseñas y compromisos de la tienda",
    consulter: "Ver reseñas y compromisos",
    repartition: "Distribución de las puntuaciones",
    reponses: "Reseñas con respuesta pública del vendedor",
    avisBoutique: "El desglose incluye las reseñas recientes de las ofertas que aparecen abajo. La puntuación de la tienda incluye todas sus ofertas publicadas.",
    avisProduit: "El desglose incluye las reseñas que aparecen abajo.",
    disponibilites: "Disponibilidad declarada por el vendedor",
    confirmer: "Las fechas indican cuándo el vendedor comprobó la disponibilidad. Confírmala con él antes de hacer el pedido.",
    seuil: "La puntuación aparece a partir de {n} reseñas.",
  },
};
