import Link from "next/link";
import { SHOPPING_COPY } from "@/lib/shopping-ai-copy";
import { SellerPixels } from "@/components/seller-pixels";
import { lirePixelsVendeur } from "@/lib/pixels-server";
import { CollectionAction } from "@/components/collection-action";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { ProductCard } from "@/components/product-card";
import { ShareButtons } from "@/components/share-buttons";
import { t, tn, type Lang } from "@/lib/i18n";
import { cheminZone, getZonesActives, libelleZone } from "@/lib/zones";
import type { CreatorProfile } from "@/lib/creators";
import { identitesVerifiees } from "@/lib/identite-verifiee";
import { BadgeIdentite } from "@/components/badge-identite";
import { headers } from "next/headers";
import { compterVisite } from "@/lib/boutik-visites";
import { EtatVide } from "@/components/etat-vide";
import { signauxBoutique } from "@/lib/reputation-boutique";
import { reputationLibelles } from "@/lib/reputation-libelles";
import { ReputationBoutique } from "@/components/reputation-boutique";
import { qualiteOffre } from "@/lib/qualite-offre";
import { estOffreEssai } from "@/lib/offre-essai";

/**
 * LA VITRINE D'UN VENDEUR — une vue, deux adresses.
 *
 * `/boutik/<slug>` est l'adresse qu'on partage ; `/createur/<id>` est celle
 * qui ne casse jamais (liens déjà en circulation, profils sans slug, `0083`
 * pas encore appliquée). Dupliquer 90 lignes de JSX entre les deux, c'est se
 * garantir qu'une correction n'atterrira un jour que d'un côté — le dépôt en
 * porte déjà la trace avec les deux copies du logo.
 *
 * `partageHref` est passé par l'appelant : c'est la SEULE différence entre
 * les deux routes, et c'est celle qui compte — le bouton « partager » doit
 * proposer l'adresse lisible dès qu'elle existe.
 */
export async function BoutiqueVue({
  creator,
  lang,
  partageHref,
}: {
  creator: CreatorProfile;
  lang: Lang;
  partageHref: string;
}) {
  // La zone du vendeur, remontée jusqu'au depatman — lue seulement si une
  // zone est déclarée : pas de lecture de table pour ne rien afficher.
  const cheminVendeur = creator.zoneId
    ? cheminZone(await getZonesActives(), creator.zoneId)
    : [];

  const initials = creator.displayName.slice(0, 2).toUpperCase();
  const rayons = [...new Set(creator.products
    .filter(p => p.creatorId === creator.id && !estOffreEssai(p.slug))
    .map(p => p.category.trim()).filter(Boolean))].slice(0, 3);
  const [pixels, signaux] = await Promise.all([
    lirePixelsVendeur(creator.id),
    signauxBoutique(creator.id, creator.products),
  ]);
  // Badge « Identité vérifiée » (0138) : vide sur toute erreur, jamais inventé.
  const identiteVerifiee = (await identitesVerifiees([creator.id])).has(creator.id);
  // docs/75 §5.A (PR-Z2) : une vue comptée APRÈS la réponse, jamais bloquante.
  compterVisite(creator.id, await headers());

  return (
    <div className="bg-grain min-h-dvh">
      <SiteNav />

      <main id="main">
      <section className="mx-auto max-w-6xl px-5 pb-8 pt-8 sm:pt-12" aria-labelledby="boutique-title">
        <div className="flex items-center gap-4 sm:gap-5">
          {creator.avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={creator.avatarUrl}
              alt={creator.displayName}
              width={80}
              height={80}
              className="h-16 w-16 shrink-0 rounded-xl object-cover sm:h-20 sm:w-20"
            />
          ) : (
            <span className="grid h-16 w-16 shrink-0 place-items-center rounded-xl bg-brand text-2xl font-extrabold text-on-brand sm:h-20 sm:w-20">
              {initials}
            </span>
          )}
          <div className="min-w-0">
            <h1 id="boutique-title" className="break-words">
              {creator.displayName}
            </h1>
            <p className="mt-1 text-sm text-mist">
              {creator.products.length} {tn(lang, creator.products.length, "creator.products.label.one", "creator.products.label")}
            </p>
            {/* Signaux de confiance (audit REA #5) : note agrégée de la boutique
                (même seuil et mêmes libellés que les fiches) et ancienneté.
                Rien ne s'affiche tant que 0153 n'est pas appliquée ou sous le
                seuil d'avis — pas de ligne vide, pas de « ★ null ». */}
            {(creator.ratingAvg !== null || creator.memberSince) && (
              <p className="mt-1 text-sm text-mist">
                {creator.ratingAvg !== null && (
                  <>
                    <span className="text-accent">★</span> {creator.ratingAvg} (
                    {creator.ratingCount} {tn(lang, creator.ratingCount, "product.reviews.badge.one", "product.reviews.badge")})
                  </>
                )}
                {creator.ratingAvg !== null && creator.memberSince && " · "}
                {creator.memberSince && (
                  <>
                    {t(lang, "creator.member.since")}{" "}
                    {new Date(creator.memberSince).toLocaleDateString(lang === "ht" ? "fr-HT" : lang, { year: "numeric", month: "long" })}
                  </>
                )}
              </p>
            )}
          </div>
        </div>

        {identiteVerifiee && (
          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1">
            <BadgeIdentite label={t(lang, "seller.identite.badge")} aide={t(lang, "seller.identite.aide")} />
            <p className="text-xs text-mist" aria-hidden="true">{t(lang, "seller.identite.aide")}</p>
          </div>
        )}

        {rayons.length > 0 && (
          <p className="mt-4 text-sm wrap-anywhere">
            <span className="font-semibold">{qualiteOffre[lang].rayons}</span> · {rayons.join(" · ")}
          </p>
        )}

        {creator.bio && (
          <p className="mt-5 max-w-2xl whitespace-pre-line break-words text-sm leading-relaxed text-mist sm:text-base">{creator.bio}</p>
        )}

        {/* Zone déclarée (PR-Z3, docs/33 §4) : « Katye, Komin — Depatman »
            + pwen repè. Rien ne s'affiche sans zone — pas de ligne vide. */}
        {cheminVendeur.length > 0 && (
          <p className="mt-4 text-sm text-mist">
            <span className="font-semibold text-cloud">
              {t(lang, "zone.seller.label")}
            </span>{" "}
            · {cheminVendeur
              .slice()
              .reverse()
              .map((z) => libelleZone(z, lang))
              .join(", ")}
            {creator.pwenRepe ? ` · ${creator.pwenRepe}` : ""}
            <span className="mt-1 block text-xs">{qualiteOffre[lang].zone}</span>
          </p>
        )}

        {/* Boutique en un lien : se partage sur WhatsApp comme une vitrine */}
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <CollectionAction kind="shops" id={creator.id} lang={lang}/>
          <ShareButtons
            path={partageHref}
            text={t(lang, "creator.share.text", { name: creator.displayName })}
            waLabel={t(lang, "share.wa")}
            copyLabel={t(lang, "share.copy")}
            copiedLabel={t(lang, "share.copied")}
          />
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-1">
          <Link href={`/assistant?vendeur=${encodeURIComponent(creator.id)}`} className="bouton bouton-secondaire">{SHOPPING_COPY[lang].sellerTitle}</Link>
          <a href="#avis-boutique" className="inline-flex min-h-11 items-center text-sm underline underline-offset-4">
            {reputationLibelles[lang].consulter}
          </a>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5" aria-labelledby="boutique-offers">
        <h2 id="boutique-offers" className="mb-4 border-t border-line pt-6">{t(lang, "creator.offers")}</h2>
        {creator.products.length === 0 ? (
          <EtatVide titre={t(lang, "creator.empty")} />
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {creator.products.map((p) => (
              <ProductCard
                key={p.slug}
                product={p}
                boutique
                labels={{
                  kindFile: t(lang, "card.kind.file"),
                  kindService: t(lang, "card.kind.service"),
                  kindPhysical: t(lang, "card.kind.physical"),
                  by: t(lang, "product.by"),
                  sales: t(lang, "product.sales"),
                  salesOne: t(lang, "product.sales.one"),
                  photoMissing: t(lang, "home.photo.missing"),
                  detail: t(lang, "creator.offer.open"),
                  lang,
                }}
              />
            ))}
          </div>
        )}
      </section>

      <div className="mx-auto max-w-6xl px-5 pb-16">
        <ReputationBoutique lang={lang} signaux={signaux} />
      </div>
      </main>
      {pixels && <SellerPixels ids={pixels} evenement={{ type: "page" }} labels={{ text: t(lang, "pixels.consent.text"), accept: t(lang, "pixels.consent.accept"), refuse: t(lang, "pixels.consent.refuse"), privacy: t(lang, "pixels.consent.privacy") }} />}
      <SiteFooter />
    </div>
  );
}
