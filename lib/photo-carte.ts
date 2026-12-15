import { getImageProps } from "next/image";
import { COVER_WIDTHS, photosCarte, TAILLES_CARTE } from "./product-image";
import { configPublique } from "./supabase/config";

/** Les cartes utilisent l'optimiseur Next déjà configuré pour le stockage
 * public du projet. Une transformation Supabase existante reste prioritaire.
 * La galerie et le fichier téléversé par le vendeur restent intacts. */
export function vignettesCarte(src: string | null) {
  if (!src) return undefined;
  const variantes = photosCarte(src);
  if (variantes || !src.startsWith("https://")) return variantes;

  let photo: URL;
  try {
    photo = new URL(src);
    if (photo.origin !== new URL(configPublique().url).origin) return undefined;
  } catch {
    return undefined;
  }
  if (photo.protocol !== "https:" || photo.port || photo.username || photo.password ||
      !/^[a-z0-9-]+\.supabase\.co$/.test(photo.hostname) ||
      !/^\/storage\/v1\/object\/public\/product-covers\/.+\.(jpe?g|png|webp)$/i.test(photo.pathname) ||
      [...photo.searchParams.keys()].some(key => key !== "v")) return undefined;

  // Limiter les variantes à la taille des cartes, y compris dans le HTML
  // d'une grille pleine. Next génère les URL et les largeurs prises en charge.
  const { props } = getImageProps({
    src, alt: "", width: COVER_WIDTHS.card, height: COVER_WIDTHS.card, sizes: TAILLES_CARTE,
  });
  return props.srcSet?.split(", ").filter(candidat => {
    const largeur = candidat.match(/ (\d+)w$/);
    return largeur && Number(largeur[1]) <= COVER_WIDTHS.card;
  }).join(", ") || undefined;
}
