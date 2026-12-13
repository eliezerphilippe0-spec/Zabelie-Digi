import { t, type Lang } from "@/lib/i18n";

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
};

const textes: Record<Lang, Textes> = {
  fr: {
    titre: "Panier de cet onglet",
    local: "Votre sélection reste dans cet onglet. Connectez-vous pour ajouter ces articles à votre compte.",
    poursuivre: "Continuer mes achats",
    compte: "Vérifiez les offres avant de les ajouter au panier du compte connecté. Vos autres articles sont conservés.",
    importer: "Ajouter les offres disponibles à mon panier",
    indisponible: "Cette offre n’est plus disponible.",
    echec: "Certains articles restent dans cet onglet. Vérifiez votre compte et réessayez.",
    recharger: "Actualiser les offres",
    deja: "Déjà dans votre panier",
    chargement: "Vérification des offres…",
  },
  ht: {
    titre: "Panyen nan onglet sa a",
    local: "Sa ou chwazi yo rete nan onglet sa a. Konekte pou ajoute yo sou kont ou.",
    poursuivre: "Kontinye fè acha",
    compte: "Verifye òf yo anvan ou mete yo nan panyen kont ki konekte a. Lòt atik yo ap rete nan panyen an.",
    importer: "Mete òf ki disponib yo nan panyen mwen",
    indisponible: "Òf sa a pa disponib ankò.",
    echec: "Gen atik ki rete nan onglet sa a. Verifye kont ou epi eseye ankò.",
    recharger: "Mete òf yo ajou",
    deja: "Deja nan panyen ou",
    chargement: "N ap verifye òf yo…",
  },
  en: {
    titre: "Cart in this tab",
    local: "Your selection stays in this tab. Sign in to add these items to your account.",
    poursuivre: "Continue shopping",
    compte: "Check these offers before adding them to the signed-in account. Your existing cart items will stay in place.",
    importer: "Add available offers to my cart",
    indisponible: "This offer is no longer available.",
    echec: "Some items remain in this tab. Check your account and try again.",
    recharger: "Refresh offers",
    deja: "Already in your cart",
    chargement: "Checking offers…",
  },
  es: {
    titre: "Carrito de esta pestaña",
    local: "Tu selección se guarda en esta pestaña. Inicia sesión para añadir estos artículos a tu cuenta.",
    poursuivre: "Seguir comprando",
    compte: "Revisa las ofertas antes de añadirlas al carrito de la cuenta conectada. Los otros artículos se conservarán.",
    importer: "Añadir las ofertas disponibles a mi carrito",
    indisponible: "Esta oferta ya no está disponible.",
    echec: "Algunos artículos siguen en esta pestaña. Comprueba tu cuenta y vuelve a intentarlo.",
    recharger: "Actualizar ofertas",
    deja: "Ya está en tu carrito",
    chargement: "Comprobando ofertas…",
  },
};

export function libellesPanierVisiteur(lang: Lang) {
  return {
    ...textes[lang],
    retirer: t(lang, "cart.remove"),
    connexion: t(lang, "nav.login"),
    erreur: t(lang, "error.generic"),
    ajout: t(lang, "cart.adding"),
    par: t(lang, "product.by"),
  };
}
