import Link from "next/link";
import { SHOPPING_COPY } from "@/lib/shopping-ai-copy";
import { BrandLogo } from "@/components/brand-logo";
import { BarreAnnonce } from "@/components/barre-annonce";
import { SignOutButton } from "@/components/sign-out-button";
import { PurgeBrouillonsCreation } from "@/components/purge-brouillons-creation";
import { LangToggle } from "@/components/lang-toggle";
import { ThemeToggle } from "@/components/theme-toggle";
import { SearchBox, type SearchSuggestion } from "@/components/search-box";
import type { Apercu } from "@/lib/decouvertes";
import { decouverteCopy } from "@/lib/decouvertes-copy";
import { MetricA } from "@/components/metric-a";
import { getTopupAvailability } from "@/lib/topup-availability";
import { HeaderShell } from "@/components/header-shell";
import { CategoryChips } from "@/components/category-chips";
import { AccountMenu, MENU_LINK } from "@/components/account-menu";
import { BarreNavigation } from "@/components/barre-navigation";
import { CompteurPanierVisiteur } from "@/components/compteur-panier-visiteur";
import { Icone } from "@/components/icone";
import { getMenuRayons, type RayonMenu } from "@/lib/taxonomy";
import { whatsappHref } from "@/lib/whatsapp";
import { getCurrentUser } from "@/lib/auth";
import { getLang } from "@/lib/i18n-server";
import { t } from "@/lib/i18n";
import { ordreVitrine, universeHref } from "@/lib/catalogue-universes";

/**
 * Suggestions de recherche : les rayons actifs NON vides, à plat.
 *
 * Les rayons vides sont exclus à dessein — décision porteur 2026-08-02 : un
 * rayon désert n'est pas un lien, et une suggestion est un lien. À catalogue
 * vide la liste est donc vide et la recherche retombe sur son chemin GET
 * normal, dont l'écran zéro-résultat porte le capteur de demande : c'est
 * exactement la sortie prévue pour ce cas.
 */
function suggestionsDepuisRayons(rayons: RayonMenu[]): SearchSuggestion[] {
  const plat: SearchSuggestion[] = [];
  const visite = (r: RayonMenu) => {
    if (!r.vide) plat.push({ href: r.href, label: r.label });
    r.enfants.forEach(visite);
  };
  rayons.forEach(visite);
  return plat;
}

/** Recherche pleine largeur sous les raccourcis sur mobile et tablette.
 * Sur ordinateur, une seule ligne ; les rayons restent en dessous.
 * Au défilement, logo et rayons se replient, les réglages restent accessibles.
 */
export async function SiteNav({ activeHref, searchContext, searchPending = false, offres }: { offres?: Apercu[]; searchPending?: boolean; activeHref?: string; searchContext?: { query?: string; filters: Record<string, string> } } = {}) {
  const [user, lang, topupAvailability] = await Promise.all([getCurrentUser(), getLang(), getTopupAvailability()]);
  // Le menu vient de la BASE (`zabelie_categories`), jamais d'une liste écrite
  // en dur : les libellés sont traduits, les rayons vides sont marqués.
  const rayons = await getMenuRayons(lang);
  const wa = whatsappHref(t(lang, "wa.prefill"));
  const rayonsPublics = ordreVitrine(offres);
  const noms = { objets: "universe.physical.short", numerique: "universe.digital.short", services: "universe.services" } as const;

  /* Compteur du panier — lu avec le client de SESSION : la RLS de 0058 ne
   * rend que le panier de l'appelant, donc aucun filtre applicatif à écrire
   * (et aucun à oublier). `head: true` : on veut le nombre, pas les lignes.
   *
   * Erreur ou 0058 non appliquée → `null`, et le badge se masque. Un panier
   * qui afficherait « 0 » alors que la table n'existe pas mentirait avec
   * aplomb ; absent, il ne dit rien. */
  let articlesPanier: number | null = null;
  if (user) {
    const { createClient: creerClientSession } = await import("@/lib/supabase/server");
    const sb = await creerClientSession();
    const { count, error: ePanier } = await sb
      .from("zabelie_cart_items")
      .select("id", { count: "exact", head: true });
    if (!ePanier) articlesPanier = count ?? 0;
  }

  /* Les liens du compte, écrits UNE fois : ils s'ouvrent depuis l'en-tête à
   * partir de `md`, depuis la barre inférieure en dessous (V-28 A19). Une seule
   * des deux places est affichée à une largeur donnée. */
  const liensCompte = (
    <>
      {user ? (
        <>
          <Link href="/tableau-de-bord" className={MENU_LINK}>
            {t(lang, "nav.dashboard")}
          </Link>
          <Link href="/tableau-de-bord/boutique#ma-boutique" className={MENU_LINK}>{t(lang, "shop.manage")}</Link>
          <Link href="/mes-achats" className={MENU_LINK}>
            {t(lang, "pay.ok.cta")}
          </Link>
          <Link href="/favoris" className={MENU_LINK}>{t(lang, "collections.favorites")}</Link>
          <Link href="/boutiques-suivies" className={MENU_LINK}>{t(lang, "collections.shops")}</Link>
          <Link href="/mes-ventes" className={MENU_LINK}>
            {t(lang, "sales.title")}
          </Link>
          {/* La messagerie n'existe que si on peut y arriver (0090). */}
          <Link href="/messages" className={MENU_LINK}>
            {t(lang, "msg.title")}
          </Link>
          <Link href="/pro" className={MENU_LINK}>
            {t(lang, "nav.pro")}
          </Link>
          {user.role === "admin" && (
            <Link href="/admin" className={MENU_LINK}>
              Admin
            </Link>
          )}
        </>
      ) : (
        <Link href="/connexion" className={`${MENU_LINK} font-semibold`}>
          {t(lang, "nav.login")}
        </Link>
      )}
      <Link href="/vendre" className={`${MENU_LINK} text-accent`}>
        {t(lang, "topbar.sell")}
      </Link>
      <div className="my-1 border-t border-line" />
      <Link href="/assistant" className={MENU_LINK}>{SHOPPING_COPY[lang].title}</Link>
      <Link href="/aide" className={MENU_LINK}>
        {t(lang, "nav.help")}
      </Link>
      <Link href="/catalogue?univers=services" className={MENU_LINK}>
        {t(lang, "universe.services")}
      </Link>
      <Link href="/#comment" className={MENU_LINK}>
        {t(lang, "nav.how")}
      </Link>
      {/* WhatsApp vit ICI, et seulement ici depuis la Phase 4 (V-28 A19) : le
          bouton flottant de l'accueil couvrait le contenu au-dessus de la barre
          inférieure. Masqué tant que le porteur n'a pas posé le numéro (env). */}
      {wa && (
        <MetricA event="whatsapp_clicked" href={wa} className={MENU_LINK}>
          {t(lang, "wa.chat")}
        </MetricA>
      )}
      {/* Le trait ne précède que la déconnexion : seul, sans session, il
          restait suspendu au bas du menu. */}
      {user && <div className="my-1 border-t border-line" />}
      {/* La déconnexion est dans le MÊME menu à toutes les largeurs :
          Android partagé, cybercafé — c'est exactement là qu'elle compte.
          Un formulaire, donc aucun JS requis. */}
      {user && (
        <SignOutButton
          label={t(lang, "nav.logout")}
          className={`${MENU_LINK} w-full text-left`}
        />
      )}
    </>
  );

  return (
    <>
    <HeaderShell className="marketplace-header sticky top-0 z-(--z-header) bg-chrome text-on-chrome">
      {/* Studio de création (D6, docs/70) : les brouillons locaux d'un autre
          compte, ou de tout le monde après la déconnexion, quittent l'appareil. */}
      <PurgeBrouillonsCreation garder={user?.id ?? null} />
      {/* LIEN D'ÉVITEMENT (audit UX 2026-09-02, #14). Invisible jusqu'au
          premier Tab, puis un vrai bouton en haut à gauche. Cible :
          `<main id="main">`. */}
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-(--z-toast) focus:rounded-xl focus:bg-brand focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-on-brand"
      >
        {t(lang, "a11y.skip")}
      </a>
      {/* BARRE D'ANNONCE — après le lien d'évitement, qui reste le premier
          arrêt du clavier ; repliée avec l'en-tête au défilement. */}
      <BarreAnnonce lang={lang} />

      <div className="mx-auto max-w-6xl px-5">
        {/* LIGNE 1 — logo · recherche · panier · compte */}
        <div className="marketplace-header-row">
          <BrandLogo className="header-fold marketplace-header-brand shrink-0 text-on-chrome" />

          <SearchBox
            compact
            variant="header"
            pending={searchPending}
            key={searchContext?.query ?? ""}
            initialQuery={searchContext?.query}
            filters={searchContext?.filters}
            placeholder={t(lang, "catalog.search.ph")}
            submitLabel={t(lang, "catalog.search.btn")}
            suggestionsLabel={t(lang, "search.sugg")}
            offres={offres}
            offresLabel={decouverteCopy(lang).search}
            items={suggestionsDepuisRayons(rayons)}
          />

          {/* Langue et apparence restent accessibles au défilement. */}
          <LangToggle current={lang} compact />
          <ThemeToggle
            label={t(lang, "nav.theme.label")}
            labels={{
              light: t(lang, "nav.theme.light"),
              dark: t(lang, "nav.theme.dark"),
              system: t(lang, "nav.theme.system"),
            }}
          />

          {/* Panier — accessible aussi aux visiteurs ; le badge n'apparaît
              qu'avec un contenu (un « 0 » n'informe pas). Client de session,
              jamais service role : le compteur est CELUI de l'appelant.
              Sous `md`, il est dans la barre inférieure (V-28 A19).
              NOM ACCESSIBLE = LE CONTENU, sans `aria-label` (Phase 5) :
              « Panyen mwen (3) » ne reprenait pas le texte visible « Panyen
              mwen 3 » et échouait à WCAG 2.5.3 avec un panier non vide ; le
              libellé reste lu sous `lg` (`sr-only`). */}
          {(
            <Link
              href="/panier" prefetch={false}
              className="relative hidden min-h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-xl lg:px-2 text-on-chrome transition hover:bg-on-chrome/10 md:inline-flex"
            >
              <Icone taille={24}>
                <path d="M3 4h2l2.4 10.4a2 2 0 002 1.6h7.2a2 2 0 002-1.6L20 7H6" />
                <circle cx="10" cy="19" r="1.4" />
                <circle cx="17" cy="19" r="1.4" />
              </Icone>
              <span className="sr-only text-sm font-semibold lg:not-sr-only">{t(lang, "cart.title")}</span>
              {!user && <CompteurPanierVisiteur />}
              {articlesPanier !== null && articlesPanier > 0 && (
                <span className="numeric absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-brand px-1 text-xs font-extrabold text-on-brand">
                  {articlesPanier}
                </span>
              )}
            </Link>
          )}

          <Link href="/mes-achats" prefetch={false} className="hidden min-h-11 shrink-0 items-center gap-2 rounded-xl px-2 text-sm font-semibold hover:bg-on-chrome/10 lg:inline-flex">
            <Icone taille={24}>
              <path d="m3.5 7 8.5-4 8.5 4v10L12 21l-8.5-4zM3.5 7 12 11l8.5-4M12 11v10M8 5l8.5 4v3" />
            </Icone>
            {t(lang, "purchases.title")}
          </Link>
          <AccountMenu label={t(lang, "nav.account")} className="hidden md:block">{liensCompte}</AccountMenu>
        </div>

        {/* LIGNE 2 — univers permanents puis rayons non vides, défilants ; se plie au
            défilement avec le logo (HeaderShell). */}
        <CategoryChips
          rayons={rayons}
          activeHref={activeHref}
          links={[
            ...rayonsPublics.filter(r => r.present).map(({ key }) => ({ href: universeHref(key), label: t(lang, noms[key]) })),
            { href: "/categories", label: t(lang, "directory.short") },
            ...rayonsPublics.filter(r => !r.present).map(({ key }) => ({ href: universeHref(key), label: t(lang, noms[key]) })),
            { href: "/recharges", label: t(lang, "universe.recharges"), note: topupAvailability === "configured" ? undefined : t(lang, topupAvailability === "sandbox" ? "availability.testing" : "availability.paused") },
            { href: "/aide", label: t(lang, "nav.help") },
          ]}
          labels={{
            all: t(lang, "nav.catalog"),
            more: t(lang, "home.chips.more"),
            nav: t(lang, "menu.rayons"),
          }}
        />
      </div>
    </HeaderShell>
    <BarreNavigation
      libelles={{
        nav: t(lang, "a11y.nav.bottom"),
        accueil: t(lang, "nav.home"),
        rayons: t(lang, "directory.short"),
        panier: t(lang, "nav.bar.cart"),
      }}
      articlesPanier={articlesPanier}
      visiteur={!user}
      compte={<AccountMenu label={t(lang, "nav.bar.account")} variante="barre">{liensCompte}</AccountMenu>}
    />
    </>
  );
}
