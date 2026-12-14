import { t, type Lang } from "@/lib/i18n";
import { libelleEssai } from "./offre-essai";

type Textes = {
  titre: string;
  local: string;
  poursuivre: string;
  compte: string;
  importer: string;
  indisponible: string;
  echec: string;
  recharger: string;
  deja: string;
  chargement: string;
  appareil: string;
  memoriser: string;
  prudence: string;
  echeance: string;
  effacer: string;
  echecMemoire: string;
  article: string;
  articles: string;
  prix: string;
  revise: string;
  voir: string;
  vendeur: string;
  libre: string;
};

const textes: Record<Lang, Textes> = {
  fr: {
    titre: "Panier de cet onglet",
    local: "Connectez-vous pour retrouver ces articles sur vos autres appareils. Vous choisirez ensuite de les ajouter à votre compte.",
    poursuivre: "Continuer mes achats",
    compte: "Vérifiez les offres avant de les ajouter au panier du compte connecté. Vos autres articles sont conservés.",
    importer: "Ajouter les offres disponibles à mon panier",
    indisponible: "Cette offre n’est plus disponible.",
    echec: "Certains articles restent dans le panier invité. Vérifiez votre compte et réessayez.",
    recharger: "Actualiser les offres",
    deja: "Déjà dans votre panier",
    chargement: "Vérification des offres…",
    appareil: "Panier de cet appareil",
    memoriser: "Garder ce panier 7 jours sur cet appareil",
    prudence: "Les autres utilisateurs de ce navigateur pourront voir ce panier. Sur un téléphone partagé, gardez-le dans cet onglet.",
    echeance: "Visible dans les autres onglets de ce navigateur jusqu’au",
    effacer: "Effacer le panier invité",
    echecMemoire: "Impossible de modifier la mémoire du panier. Vérifiez les réglages du navigateur ou le panier ouvert dans un autre onglet.",
    article: "article", articles: "articles",
    prix: "Prix du catalogue. Vérifiez les variantes et les frais éventuels sur chaque fiche.",
    revise: "Le prix a changé.",
    voir: "Vérifier l’offre", vendeur: "Vendeur",
    libre: "Ajoutez des articles sans compte depuis les fiches du catalogue.",
  },
  ht: {
    titre: "Panyen nan onglet sa a",
    local: "Konekte pou w jwenn atik sa yo sou lòt aparèy ou yo. Apre sa, w ap chwazi si w vle ajoute yo sou kont ou.",
    poursuivre: "Kontinye fè acha",
    compte: "Verifye òf yo anvan ou mete yo nan panyen kont ki konekte a. Lòt atik yo ap rete nan panyen an.",
    importer: "Mete òf ki disponib yo nan panyen mwen",
    indisponible: "Òf sa a pa disponib ankò.",
    echec: "Gen atik ki rete nan panyen envite a. Verifye kont ou epi eseye ankò.",
    recharger: "Mete òf yo ajou",
    deja: "Deja nan panyen ou",
    chargement: "N ap verifye òf yo…",
    appareil: "Panyen sou aparèy sa a",
    memoriser: "Kenbe panyen sa a sou aparèy la pandan 7 jou",
    prudence: "Lòt moun ki sèvi ak navigatè sa a ap ka wè panyen an. Si w pataje telefòn nan, kite panyen an nan onglet sa a.",
    echeance: "Ou ka wè l nan lòt onglet navigatè a jiska",
    effacer: "Efase panyen envite a",
    echecMemoire: "Nou pa ka chanje fason panyen an anrejistre. Verifye paramèt navigatè a oswa panyen ki nan lòt onglet la.",
    article: "atik", articles: "atik",
    prix: "Se pri ki nan katalòg la. Verifye opsyon ak frè pou chak atik sou fich li.",
    revise: "Pri a chanje.",
    voir: "Verifye òf la", vendeur: "Vandè",
    libre: "Ou ka ajoute atik sou fich yo nan katalòg la san w pa gen kont.",
  },
  en: {
    titre: "Cart in this tab",
    local: "Sign in to use this cart on your other devices. You can then choose to add these items to your account.",
    poursuivre: "Continue shopping",
    compte: "Check these offers before adding them to the signed-in account. Your existing cart items will stay in place.",
    importer: "Add available offers to my cart",
    indisponible: "This offer is no longer available.",
    echec: "Some items remain in your guest cart. Check your account and try again.",
    recharger: "Refresh offers",
    deja: "Already in your cart",
    chargement: "Checking offers…",
    appareil: "Cart on this device",
    memoriser: "Save this cart on this device for 7 days",
    prudence: "Anyone using this browser can see the saved cart. On a shared phone, keep your cart in this tab.",
    echeance: "Visible in other tabs in this browser until",
    effacer: "Clear guest cart",
    echecMemoire: "Unable to change cart storage. Check your browser settings or the cart in another tab.",
    article: "item", articles: "items",
    prix: "Catalog prices. Check each listing for options and any extra fees.",
    revise: "The price has changed.",
    voir: "Check listing", vendeur: "Seller",
    libre: "You can add items from catalog listings without an account.",
  },
  es: {
    titre: "Carrito de esta pestaña",
    local: "Inicia sesión para ver estos artículos en tus otros dispositivos. Podrás elegir si quieres añadirlos a tu cuenta.",
    poursuivre: "Seguir comprando",
    compte: "Revisa las ofertas antes de añadirlas al carrito de la cuenta conectada. Los otros artículos se conservarán.",
    importer: "Añadir las ofertas disponibles a mi carrito",
    indisponible: "Esta oferta ya no está disponible.",
    echec: "Algunos artículos siguen en el carrito de invitado. Comprueba tu cuenta y vuelve a intentarlo.",
    recharger: "Actualizar ofertas",
    deja: "Ya está en tu carrito",
    chargement: "Comprobando ofertas…",
    appareil: "Carrito de este dispositivo",
    memoriser: "Guardar el carrito en este dispositivo durante 7 días",
    prudence: "Quien use este navegador podrá ver tu carrito. Si compartes el teléfono, deja el carrito en esta pestaña.",
    echeance: "Visible en otras pestañas de este navegador hasta el",
    effacer: "Borrar el carrito de invitado",
    echecMemoire: "No se pudo cambiar el almacenamiento. Revisa la configuración del navegador o el carrito de otra pestaña.",
    article: "artículo", articles: "artículos",
    prix: "Precios del catálogo. Comprueba las opciones y los posibles gastos en cada ficha.",
    revise: "El precio ha cambiado.",
    voir: "Revisar oferta", vendeur: "Vendedor",
    libre: "Puedes añadir artículos desde las fichas del catálogo sin tener una cuenta.",
  },
};

export function libellesPanierVisiteur(lang: Lang) {
  return {
    ...textes[lang],
    langue: lang === "ht" ? "fr-HT" : lang,
    essai: libelleEssai[lang],
    ferme: t(lang, "availability.payment.closed"),
    sousTotal: t(lang, "cart.total"),
    retirer: t(lang, "cart.remove"),
    connexion: t(lang, "nav.login"),
    erreur: t(lang, "error.generic"),
    ajout: t(lang, "cart.adding"),
    par: t(lang, "product.by"),
  };
}
