import type { Lang } from "@/lib/i18n";

const libelles = {
  fr: {
    canal: "Notifications sur cet appareil", activer: "Autoriser les notifications", couper: "Désactiver les notifications",
    frequence: "À l’ouverture du catalogue, une notification au maximum toutes les 24 h pour une nouvelle offre. Évitez cette option sur un téléphone partagé. Le texte de votre recherche reste masqué dans la notification.",
    repli: "Notifications indisponibles. Les offres restent signalées ici à l’ouverture du catalogue.",
    nouveaute: "Une nouvelle offre correspond à votre recherche.",
    suivre: "Me prévenir à mon retour", confirmer: "Activer l’alerte", remplacer: "Remplacer mon alerte",
    accord: "Cette recherche et ses filtres resteront visibles sur cet appareil pendant 30 jours. Zabelie les vérifiera à l’ouverture du catalogue. Aucun message ne sera envoyé.",
    suivreTitre: "Recherche suivie", trouve: "Des offres correspondent à votre recherche", retirer: "Effacer l’alerte",
    echec: "Le navigateur bloque la modification de l’alerte.", indisponible: "Vérification indisponible. Ouvrez la recherche pour réessayer.",
    suggestions: "Suggestions",
    elargir: "Chercher dans toutes les zones", personnelle: "Préférences pour mes propres achats",
  },
  ht: {
    canal: "Notifikasyon sou aparèy sa a", activer: "Pèmèt notifikasyon", couper: "Dezaktive notifikasyon",
    frequence: "Lè w ouvri katalòg la, w ap resevwa yon sèl notifikasyon pou yon nouvo òf chak 24 èdtan pou pi plis. Evite sa sou yon telefòn plizyè moun itilize. Notifikasyon an pa montre sa w te chèche a.",
    repli: "Notifikasyon yo pa disponib. W ap toujou wè òf yo isit la lè w ouvri katalòg la.",
    nouveaute: "Gen yon nouvo òf ki koresponn ak rechèch ou a.",
    suivre: "Avèti m lè m retounen", confirmer: "Aktive alèt la", remplacer: "Ranplase alèt mwen an",
    accord: "Rechèch sa a ak filtè li yo ap rete vizib sou aparèy sa a pandan 30 jou. Zabelie ap verifye yo lè w ouvri katalòg la. Nou p ap voye okenn mesaj.",
    suivreTitre: "Rechèch m ap swiv", trouve: "Gen òf ki koresponn ak rechèch ou a", retirer: "Efase alèt la",
    echec: "Navigatè a bloke chanjman alèt la.", indisponible: "Nou pa ka verifye kounye a. Ouvri rechèch la pou eseye ankò.",
    suggestions: "Sijesyon",
    elargir: "Chèche nan tout zòn yo", personnelle: "Preferans pou acha pa m",
  },
  en: {
    canal: "Notifications on this device", activer: "Allow notifications", couper: "Turn off notifications",
    frequence: "When you open the catalog, get at most one notification every 24 hours for a new offer. Avoid this option on a shared phone. Notifications hide your search terms.",
    repli: "Notifications are unavailable. Matches still appear here when you open the catalog.",
    nouveaute: "A new offer matches your search.",
    suivre: "Notify me when I return", confirmer: "Turn on alert", remplacer: "Replace my alert",
    accord: "This search and its filters will stay visible on this device for 30 days. Zabelie checks for matches when you open the catalog. We won’t send you messages.",
    suivreTitre: "Saved search", trouve: "Offers match your search", retirer: "Delete alert",
    echec: "Your browser blocked the change to your alert.", indisponible: "We couldn’t check for offers. Open your search to try again.",
    suggestions: "Suggestions",
    elargir: "Search all areas", personnelle: "Preferences for my own purchases",
  },
  es: {
    canal: "Notificaciones en este dispositivo", activer: "Permitir notificaciones", couper: "Desactivar notificaciones",
    frequence: "Al abrir el catálogo, recibe como máximo una notificación cada 24 horas si hay una oferta nueva. Evita esta opción en un teléfono compartido. La notificación oculta los términos de tu búsqueda.",
    repli: "Las notificaciones no están disponibles. Verás las ofertas aquí al abrir el catálogo.",
    nouveaute: "Hay una nueva oferta que coincide con tu búsqueda.",
    suivre: "Avisarme cuando vuelva", confirmer: "Activar alerta", remplacer: "Reemplazar mi alerta",
    accord: "Esta búsqueda y sus filtros serán visibles en este dispositivo durante 30 días. Zabelie buscará coincidencias cuando abras el catálogo. No enviaremos mensajes.",
    suivreTitre: "Búsqueda guardada", trouve: "Hay ofertas que coinciden con tu búsqueda", retirer: "Borrar alerta",
    echec: "El navegador bloqueó el cambio de la alerta.", indisponible: "No pudimos comprobar las ofertas. Abre tu búsqueda para volver a intentarlo.",
    suggestions: "Sugerencias",
    elargir: "Buscar en todas las zonas", personnelle: "Preferencias para mis propias compras",
  },
};

export const libellesAlerteRecherche = (lang: Lang) => libelles[lang];
export type LibellesAlerteRecherche = ReturnType<typeof libellesAlerteRecherche>;
