/**
 * ACCUEIL VIVANT — décors de l'accueil (V-22, décision porteur du 2026-10-12).
 *
 * Des illustrations SVG, sans texte, sans produit, sans prix, sans vendeur :
 * ce ne sont pas des offres, ce sont des décors. Rien à traduire, rien à
 * promettre — et `aria-hidden`, un lecteur d'écran n'a rien à en tirer.
 *
 * Leurs couleurs sont celles du mode CLAIR, posées en dur comme dans une
 * image : une illustration ne bascule pas avec le thème, une photo non plus.
 * Le cadre qui les porte, lui, suit les tokens (`app/home-vivant.css`).
 *
 * Aucune dépendance, aucun JavaScript client : composants serveur.
 */

const INDIGO = "var(--color-chrome)";
const INDIGO_2 = "var(--color-chrome-2)";
const BORDEAUX = "var(--color-chrome-3)";
const ORANGE = "var(--color-decor-orange)";
const CREME = "var(--color-decor-creme)";

/** Littoral au couchant. La lumière et les reflets restent groupés à droite
 * pour que la baie reste lisible dans le cadrage étroit du téléphone. */
export function HomeLittoral() {
  const peche = "var(--color-decor-peche)";
  const brume = "var(--color-decor-brume)";
  return (
    <svg className="home-littoral" aria-hidden="true" focusable="false"
      viewBox="0 0 720 232" preserveAspectRatio="xMaxYMax slice">
      <defs>
        <linearGradient id="littoral-ciel" x2="0" y2="1">
          <stop stopColor={INDIGO_2} />
          <stop offset=".55" stopColor="var(--color-decor-plan-loin)" />
          <stop offset=".87" stopColor={peche} />
        </linearGradient>
        <linearGradient id="littoral-soleil" x2="0" y2="1">
          <stop stopColor={peche} />
          <stop offset=".65" stopColor="var(--color-accent-sur-chrome)" />
          <stop offset="1" stopColor={ORANGE} />
        </linearGradient>
        <linearGradient id="littoral-baie" x2="0" y2="1">
          <stop stopColor={brume} />
          <stop offset="1" stopColor={INDIGO_2} />
        </linearGradient>
        <path id="littoral-palmier" d="M-3 0Q-5-46 11-86Q1-46 4 0ZM11-86Q-12-122-34-89Q-20-96-14-93L-9-97L-11-93Q-4-93 11-86Q-20-98-30-62Q-19-77-12-77L-8-83L-9-78Q-2-86 11-86Q-11-73 1-52Q0-66 7-69L7-75L9-72L12-86Q24-79 27-64L29-67L36-53Q37-82 12-86Q32-86 39-78L38-83L43-77L55-71Q41-98 13-87Q32-106 47-99Q32-113 19-102L19-98L17-100L12-89Q14-114-8-118Q6-104 11-86Z" />
      </defs>
      <path fill="url(#littoral-ciel)" d="M0 0h720v165H0z" />
      <circle cx="531" cy="108" r="61" fill="url(#littoral-soleil)" />
      <path fill={CREME} opacity=".42" d="M339 66l79-3 16 2 50 1-69 2ZM514 92l47-2 10 1 60-1 34 3-82 1ZM416 109l81-1 38 2-59 1Z" />
      <path fill={INDIGO_2} opacity=".48" d="M0 115l176-32 70 22 51 4 34-16 52 11 21-6 20 6 28 8 32 19 40 7 65-31 39 7 92-40v102H0Z" />
      <path fill={INDIGO_2} d="M0 91l95-16 89-26 61 32 47 20 25 5 19 8 22 1 49 17 21 1 55 19H0ZM539 152l59-29 35-7 50-26 37 3v59Z" />
      <path fill={INDIGO} d="M0 81l163 13 43 8 43 14 24 2 56 22 37 4 62 13H0Z" />
      <path fill="url(#littoral-baie)" d="M0 152h720v80H0z" />
      <path fill={peche} d="M449 152h153l-98 3 61 2-35 3 42 1-83 2 46-4-29-1 9-4Zm43 14 60 1-42 3 29 2-49 1 25-5ZM484 180l73-4-32 5 17 3-25-1Zm17 13 43-4-8 3Zm-17 12 48-3-17 4Zm24 10 40-1-22 3Z" />
      <path stroke={brume} strokeWidth="1.5" opacity=".55" d="M211 169h160m-67 12h88m44-12h49m90 4h54m-88 27h35m-213 4h99m-131 11h75m-93-22h54m90 0h38" />
      <path fill={INDIGO} d="M0 151h293l97 5-64 5-50-2-26 10 71 9-37 5 113 17-127 10 97 22H0Z" />
      {/* Les voiles s'inscrivent dans la lumière, dégagées de l'horizon. */}
      <path fill={CREME} d="M473 125q-7 23-31 47l30-5ZM476 138l1 30 15 3Z" />
      <path fill={INDIGO} d="M474 123h1v53h-1Zm-37 52h61l-11 6h-39Z" />
      <path fill={INDIGO_2} d="M441 184l46-1-16 3Zm10 5h25l-15 2Z" />
      <g fill="none" stroke={INDIGO} strokeWidth="2.5" strokeLinecap="round">
        <path d="M422 48q10 0 14 6 4-8 13-10m-48 19q7 0 10 4 3-5 9-6m32-28q5 1 8 4 2-6 9-7" />
      </g>
      <path fill={INDIGO} d="M720 106l-28 8-31 20-37 7-64 15 92 3 68-6Z" />
      <g fill={peche}>
        <path d="M602 141l6-5 6 5v5h-12Zm16-6 9-6 9 6v7h-18Zm24-7 5-4 6 4v7h-11Zm19-10 9-5 8 5v9h-17Z" />
        <path fill={ORANGE} d="M616 135l11-8 11 8Zm43-17 11-7 10 7Z" />
        <path fill={INDIGO} d="M606 142h3v4h-3Zm18-5h4v5h-4Zm21-8h3v6h-3Zm22-9h4v7h-4Z" />
      </g>
      <g fill={INDIGO}>
        <use href="#littoral-palmier" transform="translate(666 200) rotate(-18) scale(1.43)" />
        <use href="#littoral-palmier" transform="translate(685 194) rotate(8) scale(1.06)" />
        <path d="M720 153q-32-7-51 21l-24-4-12 14-38 5-23 21-33 11-33 11h214Z" />
        <path d="M620 197q-2-15-19-25 22 2 29 14-1-20-11-30 20 7 23 30 3-15 19-19l-17 24Z" />
      </g>
    </svg>
  );
}


/** Festons d'un auvent : `n` arrondis de largeur `l`, posés sur la ligne `y`. */
function festons(x: number, y: number, n: number, l: number): string {
  let d = `M${x} ${y}`;
  for (let i = 0; i < n; i++) d += `c0 ${l * 0.7} ${l} ${l * 0.7} ${l} 0`;
  return `${d}z`;
}

/** Les quatre familles d'offres de la place : objet, fichier, service, recharge. */
const FAMILLES = [
  <><path d="M5 8h14l-1 12H6z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></>,
  <><path d="M14 3H6v18h12V7z" /><path d="M14 3v4h4" /><path d="M12 11v6M9.5 14.5 12 17l2.5-2.5" /></>,
  <><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M9 7V5h6v2M3 12h18" /></>,
  <><rect x="7" y="2.5" width="10" height="19" rx="2" /><path d="m12.5 7-2 4h3l-2 4" /></>,
];

/**
 * VITRINE DE LANCEMENT — la moitié droite de la bannière tant que le catalogue
 * est vide (`opening`). Un étal de marché : auvent rayé à festons, soleil à la
 * manière de la peinture naïve haïtienne, comptoir, et les quatre familles
 * d'offres en tuiles. Une vraie photo de vendeur·se la remplacera (V-21 §2,
 * remplacée par V-22 en attendant).
 */
export function HomeVitrine() {
  return (
    <div className="home-vitrine" aria-hidden="true">
      <svg className="home-vitrine-scene" viewBox="0 0 480 432" preserveAspectRatio="xMidYMid slice" focusable="false">
        <g transform="translate(392 78)" fill="var(--color-decor-peche)" stroke="var(--color-decor-peche)" strokeWidth="6" strokeLinecap="round">
          <circle r="34" stroke="none" />
          <path d="M0-50v-12M0 50v12M-50 0h-12M50 0h12M-35-35l-9-9M35 35l9 9M-35 35l-9 9M35-35l9-9" fill="none" />
        </g>
        <path d="M0 300c70-46 140-58 210-30s150 20 270-36v198H0z" fill="var(--color-decor-dune)" />
        <rect x="70" y="120" width="8" height="250" rx="3" fill={INDIGO_2} />
        <rect x="402" y="120" width="8" height="250" rx="3" fill={INDIGO_2} />
        <path d="M48 96h384l-14 44H62z" fill={INDIGO} />
        <g fill={ORANGE}>
          <path d="M96 96h32l-4 44H96z" />
          <path d="M160 96h32l-2 44h-30z" />
          <path d="M224 96h32v44h-32z" />
          <path d="M288 96h32l2 44h-30z" />
          <path d="M352 96h32l4 44h-32z" />
        </g>
        <path d="M64 96h32v44H62z" fill={CREME} />
        <path d={festons(62, 140, 22, 356 / 22)} fill={INDIGO} />
        <rect x="40" y="92" width="400" height="12" rx="6" fill={BORDEAUX} />
        <rect x="56" y="330" width="368" height="22" rx="6" fill={INDIGO} />
        <rect x="70" y="352" width="340" height="40" fill={INDIGO_2} />
      </svg>
      {FAMILLES.map((icone, i) => (
        <span key={i} className="home-vitrine-tile">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" focusable="false">
            {icone}
          </svg>
        </span>
      ))}
    </div>
  );
}

/**
 * BOUTIQUE EN PRÉPARATION — à côté de « Le catalogue prend forme ». Rendue
 * seulement quand le catalogue a répondu VIDE : sur une erreur de chargement,
 * dire « on prépare » serait faux (`app/page.tsx`).
 */
export function HomeChantier() {
  return (
    <svg className="home-chantier-art" viewBox="0 0 220 170" aria-hidden="true" focusable="false">
      <rect width="220" height="170" rx="16" fill="var(--color-decor-sable)" />
      <rect x="34" y="62" width="152" height="86" rx="4" fill={CREME} stroke={INDIGO} strokeWidth="2.5" />
      <path d="M26 40h168l-10 26H36z" fill={INDIGO} />
      <g fill={ORANGE}>
        <path d="M58 40h22l-3 26H58z" />
        <path d="M102 40h22v26h-22z" />
        <path d="M146 40h22l3 26h-22z" />
      </g>
      <path d={festons(36, 66, 14, 148 / 14)} fill={INDIGO} />
      <rect x="52" y="92" width="44" height="56" rx="3" fill="var(--color-decor-lavande)" stroke={INDIGO} strokeWidth="2" />
      <rect x="112" y="92" width="58" height="32" rx="3" fill={CREME} stroke={INDIGO} strokeWidth="2" strokeDasharray="4 4" />
      <path d="M128 108h26" stroke={ORANGE} strokeWidth="4" strokeLinecap="round" />
      <path d="M184 150 200 86M196 150l16-64M188 134h14M192 118h14M196 102h14" stroke={BORDEAUX} strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
