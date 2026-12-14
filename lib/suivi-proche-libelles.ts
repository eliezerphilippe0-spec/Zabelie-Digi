import type { Lang } from "./i18n";

const fr = {
  self: "Vérifiez ce que vous avez reçu. Signalez toute non-réception avant l’échéance. En cas de non-conformité, ajoutez vos preuves au dossier.",
  received: "Commande marquée comme reçue", noScript: "Activez JavaScript pour consulter ce suivi privé.",
  plan: "Convenez du lieu, des frais et de la date avec le vendeur. En cas de retard ou d’absence, gardez vos échanges et ouvrez le dossier de la commande.",
  check: "Vérifiez la remise avec le destinataire. Si l’article manque, signalez-le avant l’échéance. S’il ne correspond pas à l’offre, joignez les preuves à votre dossier.",
  support: "L’assistance examine la remise. Gardez les photos et vos échanges avec le vendeur dans le dossier de cette commande.",
  title: "Suivi de la remise", share: "Partager le suivi avec mon proche",
  notice: "Toute personne qui a le lien peut voir l’état de la remise pendant sept jours. Il ne contient aucun code de remise et ne permet aucune action. Un nouveau lien remplace l’ancien.",
  create: "Créer un lien", revoke: "Désactiver le lien", revoked: "Le lien est désactivé.", copy: "Copier le lien", copied: "Lien copié",
  error: "Impossible de modifier le partage. Réessayez.", expired: "Ce suivi est indisponible. Demandez un nouveau lien à l’acheteur.",
  refresh: "Actualiser", wait: "Vérification en cours…", recipient: "Ce lien permet uniquement de consulter le suivi. Prévenez l’acheteur dès la remise ou en cas de problème.",
};
export type TexteSuivi = typeof fr;
export const suiviProche: Record<Lang, TexteSuivi> = {
  fr,
  ht: {
    self: "Verifye sa ou resevwa a. Si ou pa resevwa l, fè konnen sa anvan dat limit la. Si li pa jan yo te di a, mete prèv ou nan dosye a.",
    received: "Kòmann nan make kòm resevwa", noScript: "Aktive JavaScript pou wè swivi prive sa a.",
    plan: "Antann ou ak vandè a sou kote a, frè yo ak dat la. Si li anreta oswa li pa vini, kenbe mesaj yo epi ouvri dosye kòmann nan.",
    check: "Verifye remiz la ak moun k ap resevwa a. Si atik la manke, fè konnen sa anvan dat limit la. Si li pa jan yo te di a, mete prèv yo nan dosye a.",
    support: "Ekip sipò a ap egzamine remiz la. Kenbe foto yo ak mesaj vandè a nan dosye kòmann nan.",
    title: "Swivi remiz la", share: "Pataje swivi a ak pwòch mwen",
    notice: "Nenpòt moun ki gen lyen an ka wè eta remiz la pandan sèt jou. Lyen an pa montre kòd la e li pa pèmèt okenn chanjman. Yon nouvo lyen ranplase ansyen an.",
    create: "Kreye yon lyen", revoke: "Dezaktive lyen an", revoked: "Lyen an dezaktive.", copy: "Kopye lyen an", copied: "Lyen an kopye",
    error: "Nou pa ka chanje pataj la. Eseye ankò.", expired: "Swivi sa a pa disponib. Mande achtè a yon lòt lyen.",
    refresh: "Rafrechi", wait: "N ap verifye…", recipient: "Lyen sa a sèvi sèlman pou gade swivi a. Avèti achtè a lè ou resevwa atik la oswa si gen pwoblèm.",
  },
  en: {
    self: "Check what you received. Report non-receipt before the deadline. If the order differs from the offer, add evidence to the case.",
    received: "Order marked as received", noScript: "Enable JavaScript to view this private status.",
    plan: "Agree on the place, fees and date with the seller. If they are late or absent, keep your messages and open an order case.",
    check: "Check with the recipient. Report a missing item before the deadline. If the item differs from the offer, add evidence to your case.",
    support: "Support is reviewing the handover. Keep photos and seller messages in the order case.",
    title: "Handover status", share: "Share the status with my recipient",
    notice: "Anyone with the link can see the status for seven days. It is read-only and hides the handover code. A new link replaces the previous one.",
    create: "Create link", revoke: "Disable link", revoked: "Link disabled.", copy: "Copy link", copied: "Link copied",
    error: "Sharing could not be updated. Try again.", expired: "Tracking is unavailable. Ask the buyer for a new link.",
    refresh: "Refresh", wait: "Checking…", recipient: "This link is read-only. Let the buyer know when you receive the item or if something goes wrong.",
  },
  es: {
    self: "Revisa lo que has recibido. Si no llegó, avisa antes de la fecha límite. Si no coincide con la oferta, adjunta pruebas al caso.",
    received: "Pedido marcado como recibido", noScript: "Activa JavaScript para consultar este seguimiento privado.",
    plan: "Acuerda el lugar, los gastos y la fecha con el vendedor. Si se retrasa o no llega, guarda los mensajes y abre el caso del pedido.",
    check: "Consulta al destinatario. Si falta el artículo, avisa antes de la fecha límite. Si no coincide con la oferta, adjunta pruebas al caso.",
    support: "El equipo de asistencia está revisando la entrega. Guarda las fotos y los mensajes del vendedor en el caso del pedido.",
    title: "Seguimiento de la entrega", share: "Compartir el seguimiento con mi familiar",
    notice: "Quien tenga el enlace podrá ver el estado durante siete días. Es de solo lectura y no muestra el código de entrega. Un enlace nuevo reemplaza al anterior.",
    create: "Crear enlace", revoke: "Desactivar enlace", revoked: "Enlace desactivado.", copy: "Copiar enlace", copied: "Enlace copiado",
    error: "No se pudo actualizar el enlace. Inténtalo de nuevo.", expired: "Seguimiento no disponible. Pide otro enlace al comprador.",
    refresh: "Actualizar", wait: "Comprobando…", recipient: "Este enlace es de solo lectura. Avisa al comprador al recibir el artículo o si hay algún problema.",
  },
};
