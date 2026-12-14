import { ConnectivityNotice } from "@/components/connectivity-notice";
import { marketplaceCopy } from "@/lib/marketplace-copy";
import { DocumentLanguage } from "@/components/document-language";
import type { Metadata, Viewport } from "next";
import { Manrope } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import { getLang } from "@/lib/i18n-server";
import { cookies, headers } from "next/headers";
import { siteUrl } from "@/lib/site-url";
import { SITE_TITLE, SITE_DESCRIPTION, BRAND_INK, brandIconUrl } from "@/lib/brand";
import { ThemeProvider } from "@/components/theme-provider";
import { THEME_COOKIE, THEME_INIT_SCRIPT, readThemePreference, resolveTheme } from "@/lib/theme";
import { RecoveryCatcher } from "@/components/recovery-catcher";
import { AncreAuChargement } from "@/components/ancre-au-chargement";
import { ADSENSE_CLIENT } from "@/lib/adsense";

// Polices AUTO-HÉBERGÉES par Next (servies depuis notre domaine) — supprime la
// requête tierce bloquante vers Google Fonts, gain net sur 3G. `swap` : le
// texte s'affiche immédiatement en repli puis bascule.
//
// ACCUEIL PREMIUM, PHASE 1 (2026-09-04, docs/02 V-20) : Manrope 700/800 pour
// les titres, prix et boutons, Inter pour le corps. Playfair Display (demande
// porteur du 2026-08-11) est retirée par délégation du même porteur, brief §3.2.
//
// FONTES VARIABLES, et c'est mesuré : le dépôt pose `font-semibold`, `bold`
// et `extrabold` sur des centaines d'éléments Inter. Deux graisses statiques
// (400/500) laisseraient le navigateur SYNTHÉTISER le reste — un faux gras
// qui empâte. Une variable couvre toutes les graisses dans UN fichier.
//
// INTER : VERSION 4.1 COMPLÈTE, DÉCOUPÉE POUR ZABELIE (2026-09-26, option 1
// de `docs/REVUE-2026-09-26-typographie.md`, choisie par le porteur).
// L'Inter de `next/font/google` était AMPUTÉE — mesuré au moteur de rendu :
// `✓` ×51, `→` ×12, `★` ×7 (les étoiles de notation), `⚠`… étaient dessinés
// par la police du TÉLÉPHONE, et ni le zéro barré ni le `l` distinct
// n'existaient pour les codes promo. Le fichier se régénère à l'identique par
// `scripts/decouper-police-inter.sh` ; `tests/police-inter.test.ts` l'ouvre
// et vérifie ce qu'il contient, glyphe par glyphe.
//
// Sous-ensemble `latin` SEUL côté Manrope, et c'est mesuré contre le brief (qui
// demandait `latin-ext` « pour les diacritiques kreyòl è/ò/à ») : ces lettres
// sont dans `latin` (U+00C0–U+00FF), pas dans `latin-ext`. Et next/font
// PRÉCHARGE chaque sous-ensemble déclaré : `latin-ext` ajouterait 15 Ko pour
// Manrope, pour des glyphes qu'aucune page n'affiche. Poids : Inter 52,1 Ko +
// Manrope 24,6 Ko = 76,7 Ko, sous la cible A7 (≤ 90 Ko).
//
// ⚠️ PLUS DE PRÉCHARGEMENT (mesure du 2026-10-17, zabelie.com, mobile 360 px,
// 4G lente, processeur ×4, quatre rondes entrelacées). Préchargées, les deux
// polices partaient dans l'en-tête `Link` AVANT les feuilles de style et leur
// disputaient la bande passante : premier affichage à 2,1 s. Sans
// préchargement : 0,86 s, pour le même rendu (elles sont demandées dès que la
// feuille de style les cite, et `swap` les pose à leur arrivée).
// Les deux restent en `swap`. `optional` a été ESSAYÉ pour Manrope et retiré :
// sans préchargement, elle n'arrive presque jamais dans la fenêtre de 100 ms,
// et les titres restaient dans leur police de repli à chaque première visite,
// même sur fibre — pour 0,2 s de gain mesuré. Le contenu principal est un
// texte en Inter : c'est son arrivée qui fixe le LCP, pas Manrope.
const inter = localFont({
  src: "./fonts/InterZabelie-4.1.1.woff2",
  weight: "100 900",
  style: "normal",
  variable: "--font-inter",
  display: "swap",
  preload: false,
});
const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
  preload: false,
});
// POLICE D'ACCENT (V-25 A3) : Instrument Serif Italic découpée pour Zabelie,
// lettres et accents seuls, 11,4 Ko. Total des trois : 87,9 Ko, budget 90 Ko.
// Un navigateur ne la télécharge que sur une page qui emploie `.mot-accent`.
// `adjustFontFallback` pose le `size-adjust` du repli : le basculement en `swap`
// ne déplace rien (brief Phase 1.2).
const accent = localFont({
  src: "./fonts/InstrumentSerifZabelie.woff2",
  weight: "400",
  style: "italic",
  variable: "--font-accent-serif",
  display: "swap",
  preload: false,
  fallback: ["Georgia", "Times New Roman", "serif"],
  adjustFontFallback: "Times New Roman",
});

// Source UNIQUE — partagée avec `app/manifest.ts`. Deux copies d'une chaîne de
// marque divergent : le monogramme l'a fait, en silence, pendant des semaines.
const title = SITE_TITLE;
const description = SITE_DESCRIPTION;

export const metadata: Metadata = {
  title: {
    default: title,
    template: "%s",
  },
  description,
  // Rend `og:image` absolue. Sans repli sur l'URL du déploiement, un Preview
  // sans NEXT_PUBLIC_SITE_URL pointait ses aperçus vers localhost → lien nu
  // sur WhatsApp. Voir lib/site-url.ts.
  metadataBase: new URL(siteUrl()),
  // Stable raster URLs for search engines and browsers, generated from
  // app/icon.svg: the same mark and colours as the site header.
  icons: {
    icon: [
      { url: brandIconUrl("/favicon.ico"), type: "image/x-icon", sizes: "16x16 32x32 48x48 96x96 256x256" },
      { url: brandIconUrl("/favicon.png"), type: "image/png", sizes: "96x96" },
    ],
    shortcut: brandIconUrl("/favicon.ico"),
    apple: [{ url: brandIconUrl("/apple-touch-icon.png"), type: "image/png", sizes: "180x180" }],
  },
  openGraph: {
    title,
    description,
    type: "website",
    locale: "fr_FR",
    siteName: "Zabelie",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
  // Validation du site par AdSense : une balise, aucun script ni cookie
  // (lib/adsense.ts dit ce qu'il faudra avant d'afficher une annonce).
  other: { "google-adsense-account": ADSENSE_CLIENT },
};

export const viewport: Viewport = {
  // = --color-chrome. L'indigo #17123a avait été abandonné le 2026-07-25 parce
  // que la barre d'adresse Android s'affichait violette au-dessus d'un site
  // NOIR et orange. Depuis la Phase 1 de l'accueil premium (2026-09-04), le
  // chrome (en-tête, pied) est cet indigo sur une toile crème : la barre
  // d'adresse prolonge l'en-tête. Croisé par tests/pwa-manifeste.
  themeColor: BRAND_INK,
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // BL-112 : lang suit la langue de session (lecteurs d'écran + SEO) — figé
  // sur "fr" auparavant, le Kreyòl était prononcé avec les règles du français.
  const lang = await getLang();
  const nonce = (await headers()).get("x-zabelie-nonce") ?? undefined;
  // Light remains the default; "system" is an explicit, remembered choice.
  const preference = readThemePreference((await cookies()).get(THEME_COOKIE)?.value);
  const theme = resolveTheme(preference, false);
  return (
    <html lang={lang} data-theme={theme} data-theme-preference={preference} suppressHydrationWarning className={`${inter.variable} ${manrope.variable} ${accent.variable}`}>
      <head><script nonce={nonce} id="zabelie-theme-init" dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} /></head>
      <body className="min-h-dvh antialiased">
        <ThemeProvider initialPreference={preference}>
        {/* Monté sur TOUTES les pages, parce qu'on ne sait pas d'avance où
            Supabase déposera l'utilisateur quand l'allowlist Auth ignore le
            `redirectTo` : il retombe sur le Site URL, quel qu'il soit. Ne rend
            rien et ne se déclenche que sur `type=recovery`. */}
        <DocumentLanguage />
        <RecoveryCatcher />
        {/* Certaines pages affichent un squelette avant la cible du fragment.
            On reprend le saut si le navigateur l'a déjà abandonné. */}
        <AncreAuChargement />
        <ConnectivityNotice labels={(() => { const { disconnected, reconnect, offlineLink, resume } = marketplaceCopy(lang); return { disconnected, reconnect, offlineLink, resume }; })()}/>
        {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
