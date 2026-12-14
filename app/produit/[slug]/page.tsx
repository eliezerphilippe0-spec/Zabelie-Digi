import { SellerPixels } from "@/components/seller-pixels";
import { lirePixelsVendeur } from "@/lib/pixels-server";
import { supportCopy } from "@/lib/support-copy";
import { ProductOffers } from "@/components/product-offers";
import { publicOffers } from "@/lib/product-offers-server";
import { offerCopy } from "@/lib/product-offer-copy";
import { OFFER_UUID } from "@/lib/product-offers";
import { RememberPublicListing } from "@/components/offline-marketplace";
import { ProductCommitmentDetails } from "@/components/product-commitment-details";
import { getProductCommitments } from "@/lib/product-commitments-server";
import { marketplaceCopy } from "@/lib/marketplace-copy";
import { presentationFiche, reperesFiche } from "@/lib/fiche-acheteur";
import { RepereOffre } from "@/components/repere-offre";
import { estOffreEssai, libelleEssai } from "@/lib/offre-essai";
import { RetourCatalogue } from "@/components/retour-catalogue";
import { EtatOffre } from "@/components/etat-offre";
import { headers } from "next/headers";
import { getPublicDigitalRelease } from "@/lib/digital-studio-server";
import { DigitalOfferPreview } from "@/components/digital-offer-preview";
import { getDigitalDetails } from "@/lib/digital-details-server";
import { DIGITAL_DETAIL_FIELDS } from "@/lib/digital-details";
import { CollectionAction } from "@/components/collection-action";
import { AlertePrix } from "@/components/alerte-prix";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { formatHTG } from "@/lib/sample-data";
import { getProductView, isSupabaseConfigured } from "@/lib/products";
import { createClient } from "@/lib/supabase/server";
import { listerMedias } from "@/lib/product-media";
import { lireComparePrix, pourcentageRabais } from "@/lib/product-discount";
import { GalerieProduit } from "@/components/galerie-produit";
import { getProductReviews } from "@/lib/reviews";
import { bilanAvis } from "@/lib/reputation-boutique";
import { reputationLibelles } from "@/lib/reputation-libelles";
import { AvisRecents } from "@/components/reputation-boutique";
import { identitesVerifiees } from "@/lib/identite-verifiee";
import { BadgeIdentite } from "@/components/badge-identite";
import { ReponseAvisForm } from "@/components/reponse-avis-form";
import { offreFlashActive, unitesVendues } from "@/lib/flash";
import { EclairFlash, StockFlash } from "@/components/ventes-flash";
import { FlashCountdown } from "@/components/flash-countdown";
import { BuyButton, type BuyOption } from "@/components/buy-button";
import { exigeNumero, operateurDuRayon } from "@/lib/rechaj";
import { lireAgeMinimum } from "@/lib/age-minimum";
import { createAdminClient } from "@/lib/supabase/admin";
import { AddToCart } from "@/components/add-to-cart";
import { EssayageBouton } from "@/components/essayage-bouton";
import { boutonEssayage } from "@/lib/essayage/fiche";
import { baseEssayage } from "@/lib/essayage/base";
import { lireEnvEssayage } from "@/lib/essayage/flags";
import { libellesEssayage } from "@/lib/essayage/libelles";
import { getPhysicalView } from "@/lib/products-physical";
import { chargerZoneRemise } from "@/lib/zone-remise-serveur";
import { delaiAffichable, delaiConstateVendeur, uniteDelai } from "@/lib/delai-constate";
import { isZelleEnabled } from "@/lib/zelle";
import { kobaraProposable, monCashDirectProposable, stripeProposable } from "@/lib/payment-availability";
import { usdCentsFromHtg, formatUsd } from "@/lib/payment-utils";
import { ShareButtons } from "@/components/share-buttons";
import { MessageForm } from "@/components/message-form";
import { coverUrlAt, COVER_WIDTHS, photosCarte } from "@/lib/product-image";
import { getLang } from "@/lib/i18n-server";
import { metaLangue } from "@/lib/langue-url";
import { t, tn, type Lang } from "@/lib/i18n";
import {
  kindLabelKey,
  deliveryBulletKey as bulletKey,
  deliveryNoticeKey,
  isService,
  isDownloadable,
  pickByKind,
} from "@/lib/product-kind";
import { jsonLdProduit } from "@/lib/jsonld-produit";
import { Prix } from "@/components/prix";
import { Icone } from "@/components/icone";
import { MessageErreur } from "@/components/message-erreur";
import { RappelAchat } from "@/components/rappel-achat";

export const dynamic = "force-dynamic";

/**
 * Aperçu de partage — la fiche produit est diffusée par lien WhatsApp, donc
 * cette carte EST la page d'accueil de la plupart des acheteurs.
 *
 * L'image (1200×630) était déjà générée par produit (opengraph-image.tsx),
 * mais rien ne définissait le titre ni la description : ils retombaient sur
 * ceux du layout racine, identiques pour toutes les fiches. Un lien partagé
 * s'annonçait « Zabelie — La marketplace haïtienne » au lieu du produit et de
 * son prix — et l'onglet du navigateur affichait la même chose partout.
 */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [product, lang] = await Promise.all([getProductView(slug).catch(() => undefined), getLang()]);
  if (!product) return { title: "Produit introuvable — Zabelie" };
  const langue = metaLangue(`/produit/${product.slug}`, lang);

  const essai = estOffreEssai(product.slug);
  const price = essai ? libelleEssai[lang] : formatHTG(product.priceHTG);
  const title = `${product.title} · ${price}`;
  // Le prix et le vendeur AVANT le descriptif : c'est ce qui décide le clic
  // dans un fil de discussion, et WhatsApp tronque tôt.
  const blurb = product.blurb.replace(/\s+/g, " ").trim();
  const resume = `${price} · ${t(lang, "product.by")} ${product.creator}${blurb ? `. ${blurb}` : ""}`;
  const description = resume.length > 160 ? resume.slice(0, 159) + "…" : resume;

  return {
    title,
    description,
    ...langue,
    robots: essai ? { index: false, follow: true } : langue.robots,
    openGraph: {
      title,
      description,
      type: "website",
      url: langue.alternates.canonical,
      siteName: "Zabelie",
    },
    twitter: { card: "summary_large_image", title, description },
  };
}

/**
 * Rails proposés, construits côté serveur : MonCash toujours, puis les rails
 * diaspora USD si configurés (Stripe/Zelle + USD_HTG_RATE). Le prix USD affiché
 * est indicatif — la vérité reste figée au checkout puis vérifiée en base.
 */
// `Lang`, jamais l'union recopiée à la main : c'est cette recopie qui a fait
// échouer la compilation à l'ajout de l'anglais. Ici le compilateur a bien
// énuméré le site — parce que la valeur qui entre EST un `Lang`. Un
// `lang as "fr" | "ht"` serait passé en silence.
function buildBuyOptions(lang: Lang, priceHTG: number, essai: boolean): BuyOption[] {
  if (essai) return [];
  /* PRODUIT GRATUIT (0087) — un SEUL bouton, et aucun rail de paiement.
   *
   * ⚠️ C'est la réparation d'un défaut mesuré le 2026-08-21. L'accueil porte un
   * rail « Produits gratuits » (`app/page.tsx:178`) depuis toujours ; cette
   * fonction, elle, proposait MonCash INCONDITIONNELLEMENT. Un produit à 0
   * envoyait donc `{ amount: 0 }` à MonCash. La vitrine annonçait une porte,
   * et personne n'a jamais franchi celle-là.
   *
   * ⚠️ CORRECTION DU 2026-08-22 — « que MonCash refuse » a été retiré de cette
   * phrase, et de celle de `0087`, parce que ce N'ÉTAIT PAS MESURÉ.
   * `lib/moncash.ts` transmet le montant tel quel : aucun plancher, aucun
   * garde, et aucune trace d'un appel à 0 qui aurait échoué. Nous l'avions
   * écrit au présent de l'indicatif, et cette supposition a servi de
   * justification à un rail entier.
   *
   * Ce qui reste vrai sans elle : les cinq paiements `failed` du 11 au 14 août
   * prouvent que le chemin MonCash n'a jamais abouti en bac à sable, faute de
   * compte payeur (`docs/42` §1 bis). Le rail gratuit fonctionne — une
   * acquisition à 0 HTG est passée de bout en bout le 2026-08-22. Ce qui n'est
   * pas établi, c'est qu'il était NÉCESSAIRE.
   *
   * La question est partie chez Digicel (`docs/42` §1 ter, question 7). Sa
   * réponse dira si ce retour anticipé reste le bon chemin ou devient une
   * option parmi deux. ⚠️ Le fichier de `0087` ne bouge pas : il est appliqué,
   * son empreinte est au registre. Une migration appliquée se corrige par un
   * commentaire ailleurs, jamais par une réécriture.
   *
   * Le retour anticipé est délibéré : proposer « Payer 0 HTG », ou laisser un
   * rail diaspora s'ajouter en dessous, serait absurde à l'écran et faux au
   * fond — il n'y a rien à payer, dans aucune monnaie. */
  if (priceHTG === 0) {
    return [{ rail: "gratis", label: t(lang, "product.get.free") }];
  }

  /* MonCash direct n'est PAS proposé sur une production qui ne peut pas créer
   * un paiement RÉEL (audit du 2026-11-10, P0-2, `monCashDirectProposable` ;
   * le mode `sandbox` y est fermé depuis le 2026-11-28). Le
   * serveur refuse la même chose avant toute commande : masquer le bouton ne
   * remplace pas ce refus, il évite seulement d'y envoyer l'acheteur. */
  const options: BuyOption[] = [];
  if (monCashDirectProposable()) {
    options.push({ rail: "moncash", label: t(lang, "product.pay", { price: formatHTG(priceHTG) }) });
  }
  /* KOBARA (0106) — NatCash d'abord, et en HTG : c'est un rail HAÏTIEN, il se
   * place donc au-dessus des rails diaspora en USD, pas à leur suite.
   *
   * ⚠️ MonCash via la passerelle n'apparaît QUE si `KOBARA_MONCASH=true`. Le
   * rail MonCash DIRECT existe déjà, il est le bouton principal, et il ne
   * coûte ni frais de passerelle (2,9 % à 4 %) ni maillon de détention
   * supplémentaire (`docs/03` §9.1). Afficher deux boutons MonCash par défaut
   * ferait payer plus cher à l'acheteur qui clique au hasard, sans qu'il
   * puisse le savoir. Le porteur a demandé les deux opérateurs : la capacité
   * est là, son affichage est un geste explicite.
   *
   * Les deux boutons Kobara vivent sous `kobaraProposable` : sur la
   * production, pas de bouton tant que la disponibilité publique de Kobara ne
   * vaut pas « production » (décision du porteur, 2026-11-28). */
  if (kobaraProposable()) {
    options.push({
      rail: "kobara",
      kobaraProvider: "natcash",
      label: t(lang, "product.pay.natcash", { price: formatHTG(priceHTG) }),
    });
    if (process.env.KOBARA_MONCASH?.trim() === "true") {
      options.push({
        rail: "kobara",
        kobaraProvider: "moncash",
        label: t(lang, "product.pay.kobara.moncash", { price: formatHTG(priceHTG) }),
      });
    }
  }

  const rate = Number(process.env.USD_HTG_RATE);
  if (Number.isFinite(rate) && rate > 0) {
    const usd = formatUsd(usdCentsFromHtg(priceHTG, rate));
    if (stripeProposable()) {
      options.push({ rail: "stripe", label: t(lang, "product.pay.stripe", { usd }) });
    }
    if (isZelleEnabled()) {
      options.push({ rail: "zelle", label: t(lang, "product.pay.zelle", { usd }) });
    }
  }
  return options;
}

/**
 * Équivalent USD indicatif pour la diaspora (taux public USD_HTG_RATE).
 * Affichage seulement — le montant payé reste la vérité serveur.
 */
function usdHint(priceHTG: number): string | null {
  const rate = Number(process.env.USD_HTG_RATE);
  if (!Number.isFinite(rate) || rate <= 0) return null;
  return formatUsd(usdCentsFromHtg(priceHTG, rate));
}

function Stars({ value }: { value: number }) {
  return (
    <span role="img" aria-label={`${value}/5`} className="text-accent">
      {"★".repeat(Math.round(value))}
      <span className="text-mist">{"★".repeat(5 - Math.round(value))}</span>
    </span>
  );
}

export default async function ProductPage({
  params, searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ offre?: string; recommande?: string }>;
}) {
  const { slug } = await params;
  const [product, lang] = await Promise.all([getProductView(slug), getLang()]);
  if (!product) notFound();

  const [reviews, physical, medias, compareHtg, flash, digitalRelease, digitalDetails] = await Promise.all([
    product.creatorId ? getProductReviews(product.id) : Promise.resolve([]),
    getPhysicalView(product.id),
    // Galerie V-1A — [] en démo, [] tant que 0073 n'est pas appliquée.
    isSupabaseConfigured()
      ? createClient().then((c) => listerMedias(c, product.id))
      : Promise.resolve([]),
    // Rabais V-4 — null en démo, null tant que 0075 n'est pas appliquée.
    isSupabaseConfigured()
      ? createClient().then((c) => lireComparePrix(c, product.id))
      : Promise.resolve(null),
    // Vente flash (0080) — null en démo, null tant que 0080 n'est pas appliquée.
    isSupabaseConfigured()
      ? createClient().then((c) => offreFlashActive(c, product.id))
      : Promise.resolve(null),
    isDownloadable(product.kind) ? getPublicDigitalRelease(product.id) : null,
    isDownloadable(product.kind) ? getDigitalDetails([product.id]) : null,
  ]);
  const digital = digitalDetails?.get(product.id);
  /* Barre « déjà pris » des ventes flash : même comptage que le
   * checkout (`flashEpuisee`). Seulement si l'offre a un plafond ; `null` si
   * le comptage échoue — la barre ne s'affiche pas plutôt que de mentir. */
  const flashVendues = flash && flash.unitesMax !== null ? await unitesVendues(createAdminClient(), product.id, flash) : null;
  /* AUCUN RAIL À PROPOSER (P0-2) : MonCash direct fermé sur une production non
   * configurée, et aucun autre rail activé. Le bloc d'achat le DIT au lieu de
   * rendre un bouton qui échouerait, ou pas de bouton du tout sans un mot. */
  const essai = estOffreEssai(product.slug);
  const aucunRail = buildBuyOptions(lang, flash ? flash.prixFlashHtg : product.priceHTG, essai).length === 0;

  /* Âge minimum (0115) — lu en base par l'ascendance du rayon, jamais déduit
   * du slug ici. Une lecture en échec rend 0 : la fiche n'affiche alors ni
   * mention ni case, et c'est le checkout qui refuse (503, fail-closed). La
   * fiche informe ; seul le serveur décide. */
  let ageMinimum = 0;
  if (isSupabaseConfigured() && product.sousRayonSlug !== null) {
    try {
      const lectureAge = await lireAgeMinimum(createAdminClient(), product.id, true);
      ageMinimum = lectureAge.ok ? lectureAge.age : 0;
    } catch (e) {
      console.error("[fiche] age minimum illisible", { productId: product.id, e: String(e) });
    }
  }

  /* Qui regarde ? Uniquement pour décider du point d'entrée de la messagerie
   * (un vendeur ne s'écrit pas à lui-même, un visiteur non connecté doit se
   * connecter d'abord) et pour offrir au vendeur la réponse aux avis (0139,
   * que la base revérifie). Aucune donnée personnelle n'entre dans le rendu. */
  const visiteur = isSupabaseConfigured()
    ? (await (await createClient()).auth.getUser()).data.user
    : null;
  const estVendeur = visiteur?.id === product.creatorId;
  /* Essayage virtuel (docs/74, tâche 4.3) : interrupteur, visiteur connecté
   * qui n'est pas le vendeur, fiche éligible en base ; l'exposition est notée
   * dans les deux groupes, le bouton ne s'affiche que pour le groupe « essai ». */
  const essayage = isSupabaseConfigured()
    ? await boutonEssayage({ env: lireEnvEssayage(), base: () => baseEssayage(createAdminClient()) }, product, visiteur?.id)
    : false;
  // Badge « Identité vérifiée » (0138) : vide sur toute erreur, jamais inventé.
  const identiteVerifiee = product.creatorId ? (await identitesVerifiees([product.creatorId])).has(product.creatorId) : false;
  // Pixels publicitaires du vendeur (0123) : chargés seulement après consentement.
  const pixels = await lirePixelsVendeur(product.creatorId);
  const relatedOffers = estVendeur ? [] : await publicOffers(product.id, visiteur?.id);
  const query = await searchParams;
  const offerParam = query.offre;
  const recommendationSource = typeof query.recommande === "string" && OFFER_UUID.test(query.recommande) ? query.recommande : undefined;
  const selectedOfferId = typeof offerParam === "string" && OFFER_UUID.test(offerParam) ? offerParam : undefined;
  const peutEcrire = Boolean(visiteur && product.creatorId) && !estVendeur;
  const connexionVendeur = `/connexion?next=${encodeURIComponent(`/produit/${product.slug}#contacter-vendeur`)}`;

  const commitmentApplicable = pickByKind(product.kind, { file: false, service: true, physical: true });
  const commitments = commitmentApplicable ? await getProductCommitments([product.id]) : null;
  const engagement = commitments?.get(product.id);
  const fiche = presentationFiche(lang, product.kind, engagement, aucunRail);
  // Si les deux délais divergent, ne montrer que l'engagement dans le détail.
  // Le jour même (0) est bien un délai déclaré.
  const delaiDivergent = engagement?.delivery_days != null && engagement.delivery_days !== product.deliveryDays;
  const delaiFiche = isService(product.kind, product.id) && product.deliveryDays != null
    ? (delaiDivergent ? null : product.deliveryDays === 0
        ? t(lang, "product.delivery.sameday")
        : tn(lang, product.deliveryDays, "product.delivery.days.one", "product.delivery.days", {
            days: String(product.deliveryDays),
          }))
    : null;
  const trustLabels = marketplaceCopy(lang);
  /* Zone de remise (0161) : seulement pour un objet physique, jamais bloquante —
   * `null` (aucune commune ouverte, lecture en échec) supprime le sélecteur et le
   * parcours d'achat reste identique à celui d'avant. */
  const zoneRemise = pickByKind(product.kind, { file: false, service: false, physical: true }) && isSupabaseConfigured()
    ? await chargerZoneRemise(lang, product.creatorId ?? null)
    : null;
  /* Délai constaté (0165) : MESURÉ sur les réceptions confirmées par les acheteurs,
   * jamais déclaré. Fail-closed : sans ligne (seuil non atteint, lecture en échec,
   * 0165 pas encore appliquée) la fiche reste identique à celle d'avant. */
  const delaiConstate = pickByKind(product.kind, { file: false, service: false, physical: true }) && isSupabaseConfigured()
    ? await delaiConstateVendeur(product.creatorId)
    : null;
  const delaiMontre = delaiAffichable(delaiConstate);
  const delaiTexte = delaiMontre !== null
    ? (() => { const u = uniteDelai(delaiMontre); return t(lang, u.cle, { n: String(u.n) }); })()
    : null;
  const kindKey = kindLabelKey(product.kind, product.id);
  const deliveryBulletKey = bulletKey(product.kind, product.id);
  // La zone de livraison n'a pas encore de colonne : seul le repli « à
  // convenir » est atteignable aujourd'hui pour un produit physique.
  const delivery = deliveryNoticeKey(
    product.kind,
    { zone: null, days: product.deliveryDays },
    product.id
  );

  /* JSON-LD Product + Offer (+ AggregateRating) — `docs/47` §2.1 #5.
   * Les valeurs viennent des MÊMES sources que la page : prix flash s'il est
   * actif, stock réel des variantes pour un physique. Aucun chiffre n'est
   * dérivé une seconde fois pour le balisage. */
  const jsonLd = jsonLdProduit(product, {
    prixHtg: flash ? flash.prixFlashHtg : product.priceHTG,
    disponible: physical ? physical.variants.some((v) => v.available > 0) : null,
  });

  const libellesPanier = {
    add: t(lang, "cart.add"),
    adding: t(lang, "cart.adding"),
    added: t(lang, "cart.added"),
    seeCart: t(lang, "cart.see"),
    signin: t(lang, "nav.login"),
    error: t(lang, "error.generic"),
  };
  const reperes = reperesFiche[lang];
  const actionsPanier = (
    <div className="noscript:hidden">
      <AddToCart productId={product.id} labels={libellesPanier} connecte={Boolean(visiteur)} />
      {essayage && <EssayageBouton produitId={product.id} labels={libellesEssayage(lang, product.title)} panier={libellesPanier} />}
    </div>
  );

  return (
    <div className="bg-grain min-h-dvh">
      <RememberPublicListing slug={product.slug} title={product.title} priceHTG={flash ? flash.prixFlashHtg : product.priceHTG}/>
      {!aucunRail && !essai && (
      <script nonce={(await headers()).get("x-zabelie-nonce") ?? undefined}
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      )}
      <SiteNav />

      <main id="main">
      <section className="mx-auto grid max-w-6xl gap-4 px-5 pb-16 pt-2 lg:grid-cols-2 lg:gap-x-10 lg:pt-5">
        <RetourCatalogue>
          {t(lang, "product.back")}
        </RetourCatalogue>
        {/* Visuel — la photo du vendeur si elle existe, sinon le dégradé.
            `cover_url` existait depuis 0001 et l'upload depuis 0039, mais
            aucune surface ne la lisait : le vendeur téléversait une photo
            qu'aucun acheteur ne voyait. Sur une marketplace, la photo EST le
            produit. Redimensionnée au CDN Supabase (lib/product-image), pas
            au rendu : aucun quota Vercel, ~40 Ko au lieu de 5 Mo. */}
        <div className="min-w-0">
          {coverUrlAt(product.coverUrl, COVER_WIDTHS.detail) || medias.length > 0 ? (
            /* V-1A (docs/35) : la galerie RÉELLE — l'inverse exact des
               vignettes factices retirées par BL-119. Sans 0073 appliquée,
               `medias` est vide et le rendu est la couverture seule,
               exactement comme avant. */
            <GalerieProduit
              couverture={coverUrlAt(product.coverUrl, COVER_WIDTHS.detail)}
              petitesTailles={photosCarte(product.coverUrl)}
              medias={medias.filter((m) => m.kind === "image").map((m) => m.url)}
              video={medias.find((m) => m.kind === "video")?.url ?? null}
              videoLabel={t(lang, "product.video.seller")}
              alt={product.title}
            />
          ) : (
            <div
              className={`aspect-[4/3] w-full rounded-xl bg-gradient-to-br ${product.accent}`}
            />
          )}
        </div>

        {/* Infos + achat */}
        <div className="flex min-w-0 flex-col break-words">
          <div className="flex flex-wrap items-center gap-2">
            {kindKey && (
              <span className="etiquette etiquette-neutre">
                {t(lang, kindKey)}
              </span>
            )}
            <span className="etiquette etiquette-neutre">
              {product.category}
            </span>
            {delaiFiche !== null && (
              <span className="etiquette etiquette-neutre">
                ⏱️{" "}
                {delaiFiche}
              </span>
            )}
          </div>

          <h1 className="mt-4">
            {product.title}
          </h1>
          {ageMinimum > 0 && (
            <p className="mt-3 inline-flex min-h-8 items-center gap-2 rounded-full border border-line px-3 text-sm font-semibold text-warning-text">
              <span aria-hidden="true">{ageMinimum}+</span>
              {t(lang, "age.badge").replace("{age}", String(ageMinimum))}
            </p>
          )}
          {/* PRIX SOUS LE TITRE (chantier design, Phase 4, V-28 A20) : il était
              rendu vers y = 1 000 px sur un téléphone, après la description, les
              caractéristiques et la compatibilité. Seul l'ordre change : flash,
              rabais et prix gardent leurs sources. */}
          <div className="mt-2" data-zone-prix>
          {/* Rabais V-4 : l'ancien prix barré est un prix RÉELLEMENT
              pratiqué (contrainte + RPC de 0075 — jamais une saisie libre). */}
          {/* Vente flash (0080) : prime sur le rabais — deux barrés
              empilés seraient deux vérités. Le prix FAIT FOI au serveur du
              checkout ; ceci est l'étalage. */}
          {flash ? (
            <div className="grid gap-2">
              <p className="flex flex-wrap items-center gap-2 text-sm text-mist">
                <span className="inline-flex items-center gap-1 rounded-full bg-brand px-2 py-0.5 text-xs font-bold text-on-brand">
                  <EclairFlash className="h-3.5 w-3.5" />
                  {t(lang, "product.flash.badge")}
                </span>
                <span className="line-through">{formatHTG(product.priceHTG)}</span>
                <span className="rounded-full border border-brand px-2 py-0.5 text-xs font-bold text-brand">
                  −{pourcentageRabais(product.priceHTG, flash.prixFlashHtg)}%
                </span>
                <FlashCountdown fin={flash.fin} prefix={t(lang, "product.flash.ends")} />
              </p>
              <StockFlash lang={lang} unitesMax={flash.unitesMax} vendues={flashVendues} />
            </div>
          ) : (
            compareHtg &&
            compareHtg > product.priceHTG && (
              <p className="text-sm text-mist">
                <span className="line-through">{formatHTG(compareHtg)}</span>
                <span className="ml-2 rounded-full border border-brand px-2 py-0.5 text-xs font-bold text-brand">
                  −{pourcentageRabais(compareHtg, product.priceHTG)}%
                </span>
              </p>
            )
          )}
          {/* Prix en plein (audit UX 2026-09-02, #7) : le chiffre qui décide
              l'achat ne se rend pas en dégradé transparent. */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <p className="numeric text-3xl">
            {physical && physical.variants.length > 1 && !flash ? <span className="mr-2 text-sm font-normal">{t(lang, "product.price.from")}{" "}</span> : null}
            {/* L'équivalent ≈USD porte sur le prix RÉELLEMENT affiché et
                débité (le prix flash s'il y en a un), pas sur le prix plein :
                afficher un HTG remisé à côté d'un ≈USD au tarif fort est une
                contradiction qui se lit comme une arnaque (audit REA
                2026-10-26, #6). Le bouton MonCash prend déjà le prix flash. */}
            <Prix montant={flash ? flash.prixFlashHtg : product.priceHTG} />
            {usdHint(flash ? flash.prixFlashHtg : product.priceHTG) && (
              <span className="ml-2 align-middle text-base font-semibold text-mist">
                ≈ {usdHint(flash ? flash.prixFlashHtg : product.priceHTG)}
              </span>
            )}
          </p>
          {aucunRail && <EtatOffre lang={lang} slug={product.slug} prix={flash ? flash.prixFlashHtg : product.priceHTG} />}
          </div>
          {/* Preuve sociale À CÔTÉ du prix : c'est là que l'hésitation se joue. */}
          {(product.ratingAvg !== null || product.sales > 0) && (
            <p className="mt-1 text-sm text-mist">
              {product.ratingAvg !== null && (
                <>
                  <span className="text-accent">★</span> {product.ratingAvg} (
                  {product.ratingCount} {tn(lang, product.ratingCount, "product.reviews.badge.one", "product.reviews.badge")})
                </>
              )}
              {product.ratingAvg !== null && product.sales > 0 && " · "}
              {product.sales > 0 && (
                <>
                  {product.sales} {tn(lang, product.sales, "product.sales.one", "product.sales")}
                </>
              )}
            </p>
          )}
          </div>
          {aucunRail ? (
            <div>
              {actionsPanier}
              {product.creatorId && !estVendeur && (
                <Link href={visiteur ? "#contacter-vendeur" : connexionVendeur}
                  className="mt-1 inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4">
                  {t(lang, visiteur ? "msg.ask.title" : "msg.login")}
                </Link>
              )}
            </div>
          ) : (
            <a href="#acheter" className="bouton bouton-secondaire mt-2 hidden lg:inline-flex">{reperes.voir}</a>
          )}
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-mist">
            {product.creatorId ? (
              <Link
                href={`/createur/${product.creatorId}`}
                className="inline-flex min-h-11 min-w-0 items-center text-cloud underline underline-offset-4"
              >
                {t(lang, "product.by")} {product.creator}
              </Link>
            ) : (
              <span>{t(lang, "product.by")} {product.creator}</span>
            )}
            {identiteVerifiee && (
              <BadgeIdentite label={t(lang, "seller.identite.badge")} aide={t(lang, "seller.identite.aide")} />
            )}
            {product.creatorId && (
              <Link prefetch={false} href={`/createur/${product.creatorId}#avis-boutique`}
                className="inline-flex min-h-11 items-center underline underline-offset-4">
                {reputationLibelles[lang].consulter}
              </Link>
            )}
          </div>
          <RepereOffre lang={lang} produit={product} physique={physical} engagement={engagement}
            tarifFlash={flash?.prixFlashHtg} conditions={zoneRemise} fichier={digital}
            manifeste={digitalRelease?.manifest} />
          <p className="mt-3 whitespace-pre-line text-base leading-7 text-mist">{product.blurb}</p>

          {isService(product.kind, product.id) && product.serviceIncludes.length > 0 && (
            <div className="mt-4 rounded-xl border border-line bg-surface/40 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-mist">
                {t(lang, "product.includes")}
              </p>
              <ul className="mt-2 space-y-1.5 text-sm">
                {product.serviceIncludes.map((item, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="mt-0.5 text-accent">✓</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Compatibilité véhicule — décisif sur une pièce détachée :
              l'acheteur a déjà payé quand il découvre l'erreur de référence.
              Bloc À PART, juste sous le prix : ce n'est pas une ligne de
              réassurance, c'est un fait qui décide l'achat. Il était imbriqué
              dans un <li> de la liste ci-dessous, avec le texte de livraison
              coupé en deux autour — balisage invalide (un <ul> dans un <li>
              d'une autre liste) et ordre de lecture faux. */}
          {physical && physical.fitment.length > 0 && (
            <div className="mt-6 rounded-xl border border-brand/40 bg-surface/50 p-5">
              <p className="text-sm font-semibold">{t(lang, "product.fitment.title")}</p>
              <ul className="mt-2 flex flex-wrap gap-2">
                {physical.fitment.map((f, i) => (
                  <li
                    key={i}
                    className="rounded-full border border-line px-3 py-1 text-sm text-cloud"
                  >
                    {f.kind === "moto" ? "🏍️ " : "🚗 "}
                    {f.make} {f.model} · {f.yearStart}
                    {f.yearEnd ? `–${f.yearEnd}` : "+"}
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-sm text-mist">
                {t(lang, "product.fitment.note")}
              </p>
            </div>
          )}

          <div id="acheter" className="mt-5 scroll-mt-44 rounded-xl border border-line bg-surface/60 p-3 sm:p-5">
            {pickByKind(product.kind, { file: false, service: false, physical: true }, product.id) && (
              <section aria-labelledby="remise-avant-achat" className="px-1 pt-1">
                <h2 id="remise-avant-achat" className="titre-bloc">{t(lang, "product.handover.title")}</h2>
                <ul className="mt-2 list-disc space-y-1 pl-4 text-sm text-mist">
                  <li>{t(lang, "product.handover.place")}</li>
                  <li>{t(lang, "product.handover.time")}</li>
                  <li>{t(lang, "product.handover.fees")}</li>
                </ul>
                {delaiTexte !== null && delaiConstate && (
                  <p className="mt-3 text-sm">
                    {t(lang, "product.measured.delay", { delay: delaiTexte, n: String(delaiConstate.nb) })}
                    <span className="mt-1 block text-xs text-mist">{t(lang, "product.measured.note")}</span>
                  </p>
                )}
                <p className="mt-3 text-xs text-mist">{t(lang, "product.handover.note")}</p>
                <div className="mt-2 flex flex-wrap gap-x-5 text-sm">
                  {product.creatorId && !estVendeur && (
                    <Link href={visiteur ? "#contacter-vendeur" : connexionVendeur}
                      className="inline-flex min-h-11 items-center font-semibold text-cloud underline">
                      {t(lang, "product.handover.contact")}
                    </Link>
                  )}
                  {fiche.guide && <Link href={fiche.guide.href} className="inline-flex min-h-11 items-center underline">
                    {fiche.guide.title}
                  </Link>}
                </div>
              </section>
            )}
            {commitmentApplicable && <ProductCommitmentDetails value={commitments?.get(product.id)} labels={fiche.labels} locale={lang === "ht" ? "fr-HT" : lang}
              sameDay={t(lang, "product.delivery.sameday")}
              canContact={Boolean(product.creatorId && !estVendeur && isService(product.kind))}
              listedDelay={delaiFiche} href={visiteur ? "#contacter-vendeur" : connexionVendeur}/>}
            <div className="mt-5">
              {aucunRail ? <MessageErreur>{t(lang, "availability.payment.closed")}</MessageErreur> : (
              <BuyButton
                key={product.id}
                offerId={selectedOfferId}
                recommendationSource={recommendationSource}
                draftScope={visiteur?.id}
                trustLabels={trustLabels}
                recipient={pickByKind(product.kind, { file: false, service: false, physical: true }) ? {
                  toggle: t(lang, "recipient.toggle"), name: t(lang, "recipient.name"), phone: t(lang, "recipient.phone"), locality: t(lang, "recipient.locality"), note: t(lang, "recipient.note"), consent: t(lang, "recipient.consent"), hint: t(lang, "recipient.hint"), invalid: t(lang, "recipient.invalid"), summary: t(lang, "recipient.summary"),
                } : undefined}
                zoneRemise={zoneRemise ? {
                  ...zoneRemise,
                  locale: lang === "ht" ? "fr-HT" : lang,
                  pointsLabels: { title: t(lang, "pr.title"), note: t(lang, "pr.note"), call: t(lang, "pr.call") },
                  labels: {
                    title: t(lang, "zr.title"), hint: t(lang, "zr.hint"), depatman: t(lang, "zr.depatman"),
                    komin: t(lang, "zr.komin"), katye: t(lang, "zr.katye"), allDepatman: t(lang, "zr.allDepatman"),
                    allKomin: t(lang, "zr.allKomin"), needKomin: t(lang, "zr.needKomin"), notCovered: t(lang, "zr.notCovered"),
                    fee: t(lang, "zr.fee"), feeFree: t(lang, "zr.fee.free"), delay: t(lang, "zr.delay"),
                    unitHours: t(lang, "zr.unit.hours"), unitDays: t(lang, "zr.unit.days"), termsNote: t(lang, "zr.terms.note"), paused: t(lang, "zr.paused"),
                  },
                } : undefined}
                productId={product.id}
                variants={physical?.variants.map(v => ({ ...v,
                  priceHTG: flash ? flash.prixFlashHtg : v.priceHTG,
                  compareHTG: flash ? v.priceHTG : v.compareHTG,
                  options: buildBuyOptions(lang, flash ? flash.prixFlashHtg : v.priceHTG, essai),
                }))}
                stockLabels={{
                  chooseVariant: t(lang, "product.stock.choose"),
                  outOfStock: t(lang, "product.stock.out"),
                  lastUnits: t(lang, "product.stock.last"),
                  inStock: t(lang, "product.stock.in"),
                  variantOut: t(lang, "product.stock.variantOut"),
                  variantDefault: t(lang, "product.variant.default"),
                }}
                options={buildBuyOptions(lang, flash ? flash.prixFlashHtg : product.priceHTG, essai)}
                othersLabel={t(lang, "pay.other")}
                loadingLabel={t(lang, "pay.redirect")}
                coupon={{
                  have: t(lang, "coupon.have"),
                  placeholder: t(lang, "coupon.ph"),
                  apply: t(lang, "coupon.apply"),
                  applied: t(lang, "coupon.applied"),
                  invalid: t(lang, "coupon.invalid"),
                }}
                /* Recharge (0099) : le champ n'existe QUE pour une fiche
                   rangée sous « Recharge téléphone ». Le serveur revérifie —
                   il remonte l'ascendance du rayon en SQL — donc masquer le
                   champ ne permet jamais de s'en passer, ça n'affiche rien
                   d'inutile ailleurs. */
                rechaj={
                  exigeNumero(product.sousRayonSlug)
                    ? {
                        operateur: operateurDuRayon(product.sousRayonSlug),
                        labels: {
                          title: t(lang, "rechaj.title"),
                          placeholder: t(lang, "rechaj.ph"),
                          confirm: t(lang, "rechaj.confirm"),
                          mismatch: t(lang, "rechaj.mismatch"),
                          invalid: t(lang, "rechaj.invalid"),
                          warning: t(lang, "rechaj.warning"),
                          hint: t(lang, "rechaj.hint"),
                        },
                      }
                    : undefined
                }
                /* Âge minimum (0115) : la case n'existe que pour une fiche
                   restreinte. Le serveur relit le seuil et refuse sans elle —
                   la masquer ne permet jamais de s'en passer. */
                ageMinimum={
                  ageMinimum > 0
                    ? { age: ageMinimum, label: t(lang, "age.attest").replace("{age}", String(ageMinimum)) }
                    : undefined
                }
                errors={{
                  generic: t(lang, "error.generic"),
                  network: t(lang, "error.network"),
                  provider: t(lang, "error.provider"),
                }}
              />
              )}
              {/* ── L'ESCROW, DIT LÀ OÙ ON HÉSITE ────────────────────────
                  Ajouté le 2026-08-27. `trust.2.b` — « le vendeur n'est payé
                  qu'après la remise » — n'était rendu QUE sur l'accueil
                  (app/page.tsx:412). Absent de la fiche produit, du panier et
                  de la page de succès : c'est-à-dire de toutes les pages où
                  quelqu'un hésite à payer.

                  Or c'est le seul différenciateur qu'AUCUN des sept
                  concurrents du relevé n'annonce (docs/45 §4.6). Construit,
                  éprouvé, invisible.

                  ⚠️ Pas sur un fichier : la livraison y est immédiate, et la
                  même phrase y sèmerait un doute au lieu de le lever. Le test
                  `isDownloadable` porte la distinction — comparaison de type
                  hors de `lib/product-kind.ts` interdite (CLAUDE.md). */}
              {!aucunRail && !isDownloadable(product.kind, product.id) && (
                <p className="mt-3 flex items-start gap-2 text-xs text-mist">
                  <Icone taille={16} className="mt-0.5 stroke-success">
                    <path d="M4 8h16v11H4zM8 8V6a4 4 0 018 0v2" />
                  </Icone>
                  {t(lang, "trust.2.b")}
                </p>
              )}

              {/* Le panier ne remplace pas l'achat direct : il ajoute le cas
                  « je prends plusieurs choses ». Bouton secondaire, sous le
                  primaire — la hiérarchie dit le chemin recommandé. */}
              {!aucunRail && actionsPanier}
            </div>
            {/* Réassurance générale APRÈS le bouton (V-28 A20) : la remise, qu'il
                faut lire avant de payer, reste au-dessus. */}
            <section className="mt-5 border-t border-line pt-4" aria-labelledby="achat-confiance">
              <h2 id="achat-confiance" className="titre-bloc">{aucunRail ? t(lang, "product.protection") : supportCopy(lang).trustTitle}</h2>
              {!aucunRail && <p className="mt-2 text-sm text-mist">{supportCopy(lang).trustLocal}</p>}
              {fiche.mentionFrais && <p className="mt-2 text-sm text-mist">{supportCopy(lang).trustFees}</p>}
              <Link href="/aide#probleme" className="mt-2 inline-flex min-h-11 items-center text-sm underline">{supportCopy(lang).trustReturn}</Link>
            </section>
            {/* Mention de livraison — dépend du type. Elle était affichée
                inconditionnellement (« Livraison instantanée après
                confirmation du paiement »), y compris sur un produit
                physique. Sur un produit physique, elle attribue explicitement
                l'information au vendeur : Zabelie ne livre pas. */}
            {fiche.afficherMention && delivery && (
              <p className="mt-3 text-center text-sm text-mist">
                {t(lang, delivery.key, delivery.params)}
              </p>
            )}
          </div>

          {/* CARACTÉRISTIQUES SOUS LA CARTE D'ACHAT (chantier design, Phase 4,
              V-28 A20) : poids, dimensions, marque informent, ils ne décident
              pas l'achat. La compatibilité véhicule, qui le décide, reste au-dessus. */}
          {/* ── Caractéristiques (V-2, docs/35) — seulement ce qui est
                 RENSEIGNÉ : pas de ligne vide, pas de tiret décoratif. ── */}
          {physical?.specs && (
            <div className="mt-6 rounded-xl border border-line bg-surface/40 p-4">
              <h2 className="text-cloud titre-bloc">
                {t(lang, "product.specs.title")}
              </h2>
              <dl className="mt-2 space-y-1 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-mist">{t(lang, "product.specs.weight")}</dt>
                  <dd>{physical.specs.weightGrams} g</dd>
                </div>
                {physical.specs.lengthMm &&
                  physical.specs.widthMm &&
                  physical.specs.heightMm && (
                    <div className="flex justify-between gap-4">
                      <dt className="text-mist">{t(lang, "product.specs.dims")}</dt>
                      <dd>
                        {Math.round(physical.specs.lengthMm / 10)} ×{" "}
                        {Math.round(physical.specs.widthMm / 10)} ×{" "}
                        {Math.round(physical.specs.heightMm / 10)} cm
                      </dd>
                    </div>
                  )}
                {physical.specs.brand && (
                  <div className="flex justify-between gap-4">
                    <dt className="text-mist">{t(lang, "sell.specs.brand")}</dt>
                    <dd>{physical.specs.brand}</dd>
                  </div>
                )}
                {physical.specs.material && (
                  <div className="flex justify-between gap-4">
                    <dt className="text-mist">{t(lang, "sell.specs.material")}</dt>
                    <dd>{physical.specs.material}</dd>
                  </div>
                )}
                {physical.specs.condition && (
                  <div className="flex justify-between gap-4">
                    <dt className="text-mist">{t(lang, "sell.specs.condition")}</dt>
                    <dd>
                      {t(
                        lang,
                        physical.specs.condition === "nef"
                          ? "specs.condition.nef"
                          : "specs.condition.dezyem"
                      )}
                    </dd>
                  </div>
                )}
                {physical.specs.fragile && (
                  <div className="flex justify-between gap-4">
                    <dt className="text-mist">{t(lang, "product.specs.fragile")}</dt>
                    <dd>✓</dd>
                  </div>
                )}
              </dl>
            </div>
          )}

          <ProductOffers offers={relatedOffers} copy={offerCopy(lang)}/>
          {digitalRelease && <DigitalOfferPreview manifest={digitalRelease.manifest} lang={lang}/>}
          {isDownloadable(product.kind) && <section className="mt-6 rounded-xl border border-line bg-surface p-5" aria-labelledby="digital-details-title">
            <h2 className="scroll-mt-52" id="digital-details-title">{t(lang, "digital.title")}</h2>
            {digital && DIGITAL_DETAIL_FIELDS.some((key) => digital[key]) && <>
              <dl className="mt-4 grid gap-4 sm:grid-cols-2">
                {DIGITAL_DETAIL_FIELDS.filter((key) => digital[key]).map((key) => <div key={key} className={key === "contents" || key === "license" ? "sm:col-span-2" : ""}>
                  <dt className="text-sm font-semibold text-mist">{t(lang, `digital.${key}`)}</dt>
                  <dd className="mt-1 whitespace-pre-line break-words text-base">{digital[key]}</dd>
                </div>)}
              </dl>
              <p className="mt-4 text-sm text-mist">{t(lang, "digital.source")}</p>
            </>}
            {(!digital?.formats || !digital?.compatibility || !digital?.license) && <p className="mt-3 text-sm text-mist">{t(lang, "digital.check")}</p>}
            <p className="mt-3 text-sm text-mist">{t(lang, "digital.access")}</p>
            {fiche.guide && <Link href={fiche.guide.href} className="mt-2 inline-flex min-h-11 items-center text-sm underline">
              {fiche.guide.title}
            </Link>}
          </section>}
          {!aucunRail && isDownloadable(product.kind) && (
            <a href="#acheter" className="bouton bouton-secondaire mt-4">
              {t(lang, "product.cta.bottom", { price: formatHTG(flash ? flash.prixFlashHtg : product.priceHTG) })}
            </a>
          )}

          <ul className="mt-6 space-y-2 text-sm text-mist">
            {!aucunRail && <li>{t(lang, "product.secure")}</li>}
            {/* Promesse d'escrow, formulée sur l'ARGENT (jamais sur la qualité
                du vendeur, ce qui déclencherait promesse-vendeur) et adossée au
                vrai : maturation J+7 (0006), fenêtre qui « laisse le temps d'un
                remboursement » (vendeur.retrait.regle), sans « remboursement
                garanti » (faq.a5). Vraie pour tous les product_kind. */}
            {!aucunRail && <li>{t(lang, "product.protege")}</li>}
            {/* Ligne de mode de remise. Absente sur un produit physique : la
                mention de livraison sous le prix dit déjà ce que le vendeur
                déclare, et rien d'autre n'est vrai — Zabelie ne livre pas.
                Aucune seconde formulation inventée ici. */}
            {deliveryBulletKey && (isService(product.kind) ? product.creatorId && !estVendeur : !aucunRail) && (
              <li>{t(lang, deliveryBulletKey)}</li>
            )}
            <li>{t(lang, "product.verifiedOnly")}</li>
          </ul>

          {/* ⚠️ LE POINT D'ENTRÉE DE LA MESSAGERIE (0090). Sans lui, les tables,
              la route et les écrans seraient un artefact sans appelant —
              exactement le défaut que `docs/44` a trouvé sur l'API v1.
              `tests/messagerie.test.ts` croise ce rendu avec le composant.

              Il est placé APRÈS le bloc de confiance et AVANT le partage :
              la question vient quand l'acheteur hésite encore, pas quand il
              a déjà décidé de transmettre la fiche. */}
          {product.creatorId && (
            <div id="contacter-vendeur" className="mt-6 scroll-mt-32 rounded-xl border border-line bg-surface/40 p-4">
              <h2 className="text-cloud titre-bloc">{t(lang, "msg.ask.title")}</h2>
              {peutEcrire ? (
                <MessageForm
                  productId={product.id}
                  labels={{
                    placeholder: t(lang, "msg.placeholder"),
                    send: t(lang, "msg.send"),
                    sending: t(lang, "msg.sending"),
                    sent: t(lang, "msg.sent"),
                    warn: t(lang, "msg.warn"),
                  }}
                />
              ) : (
                estVendeur ? (
                  <p className="mt-2 text-sm text-mist">{t(lang, "msg.own")}</p>
                ) : (
                  <Link href={connexionVendeur} className="mt-2 inline-flex min-h-11 items-center text-sm text-mist underline hover:text-cloud">
                    {t(lang, "msg.login")}
                  </Link>
                )
              )}
            </div>
          )}

          <div id="favoris" className="mt-6 scroll-mt-52 noscript:hidden">
            {!visiteur && product.creatorId && <p className="mb-2 text-sm text-mist">{reperes.compte}</p>}
            <CollectionAction kind="favorites" id={product.id} lang={lang}/>
          </div>
          {!estVendeur && <div id="alerte-prix" className="scroll-mt-52 noscript:hidden"><AlertePrix compte={visiteur?.id} id={product.id} lang={lang} /></div>}
          <div className="mt-6">
            <ShareButtons
              path={`/produit/${product.slug}`}
              text={`${product.title}, ${essai ? libelleEssai[lang] : formatHTG(product.priceHTG)} ${t(lang, "product.share")}`}
              waLabel={t(lang, "share.wa")}
              copyLabel={t(lang, "share.copy")}
              copiedLabel={t(lang, "share.copied")}
            />
          </div>
        </div>
      </section>

      {/* Avis vérifiés */}
      {reviews.length > 0 && (
        <section id="avis-produit" className="mx-auto max-w-6xl scroll-mt-44 px-5 pb-16">
          <h2>
            {t(lang, "product.reviews")}
          </h2>
          {product.ratingAvg !== null && (
            <p className="mt-2 text-sm">
              <Stars value={product.ratingAvg} /> {product.ratingAvg} (
              {product.ratingCount} {tn(lang, product.ratingCount, "product.reviews.badge.one", "product.reviews.badge")})
            </p>
          )}
          <p className="mt-1 text-sm text-mist">
            {t(lang, "product.reviews.note")}
          </p>
          <AvisRecents lang={lang} bilan={bilanAvis(reviews)} />
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {reviews.map((r) => (
              <li
                key={r.id}
                className="rounded-xl border border-line bg-surface/60 p-4"
              >
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">{r.buyerName ?? t(lang, "product.reviews.auteur")}</span>
                  <Stars value={r.rating} />
                </div>
                {r.comment && (
                  <p className="mt-2 whitespace-pre-line break-words text-sm text-mist">{r.comment}</p>
                )}
                <p className="mt-2 text-xs text-mist">
                  {new Date(r.createdAt).toLocaleDateString(lang === "ht" ? "fr-HT" : lang, { timeZone: "America/Port-au-Prince" })} ·{" "}
                  {t(lang, "product.verified")}
                </p>
                {r.reponse ? (
                  <div className="mt-3 border-l border-line pl-3">
                    <p className="text-xs font-semibold text-cloud">{t(lang, "review.reponse.titre")}</p>
                    <p className="mt-1 whitespace-pre-line break-words text-sm text-mist">{r.reponse.texte}</p>
                    <p className="mt-1 text-xs text-mist">{new Date(r.reponse.le).toLocaleDateString(lang === "ht" ? "fr-HT" : lang, { timeZone: "America/Port-au-Prince" })}</p>
                  </div>
                ) : (
                  estVendeur && (
                    <ReponseAvisForm
                      reviewId={r.id}
                      labels={{
                        cta: t(lang, "review.reponse.cta"),
                        placeholder: t(lang, "review.reponse.placeholder"),
                        envoyer: t(lang, "review.reponse.envoyer"),
                        annuler: t(lang, "review.reponse.annuler"),
                        aide: t(lang, "review.reponse.aide"),
                        erreur: t(lang, "review.reponse.erreur"),
                        deja: t(lang, "review.reponse.deja"),
                        reseau: t(lang, "review.reponse.reseau"),
                      }}
                    />
                  )
                )}
              </li>
            ))}
          </ul>

          {/* CTA bas de page : le lecteur convaincu par les
              avis ne doit pas remonter chercher le bouton. Ancre, pas un
              second checkout — un seul point d'achat, zéro état dupliqué. */}
          {!aucunRail && (
          <div className="mt-8 text-center">
            <a
              href="#acheter"
              className="bouton bouton-primaire"
            >
              {/* Le prix du bouton est celui qui sera débité : flash s'il y en a
                  un (audit du 2026-11-10). Il affichait le prix normal pendant
                  une vente flash, à côté d'un bloc d'achat au prix flash. */}
              {t(lang, "product.cta.bottom", { price: formatHTG(flash ? flash.prixFlashHtg : product.priceHTG) })}
            </a>
          </div>
          )}
        </section>
      )}

      {/* RAPPEL D'ACHAT (P0-6) : téléphone seulement, effacé dès qu'un bouton
          principal est à l'écran (`components/rappel-achat.tsx`). Même prix que
          la zone de prix : flash s'il y en a un, « à partir de » si plusieurs
          variantes. Absent quand aucun rail n'est proposable (P0-2). */}
      {!aucunRail && (
        <RappelAchat>
          {(flash ? flash.prixFlashHtg : product.priceHTG) > 0 ? (
            <span className="min-w-0 truncate text-sm text-mist">
              {physical && physical.variants.length > 1 && !flash ? <>{t(lang, "product.price.from")}{" "}</> : null}
              <Prix montant={flash ? flash.prixFlashHtg : product.priceHTG} className="text-lg" />
            </span>
          ) : <span aria-hidden="true" />}
          <a href="#acheter" className="bouton bouton-primaire bouton-compact shrink-0">
            {t(lang, (flash ? flash.prixFlashHtg : product.priceHTG) > 0 ? "product.cta.sticky" : "product.get.free")}
          </a>
        </RappelAchat>
      )}

      {pixels && <SellerPixels ids={pixels} evenement={{ type: "produit", productId: product.id, valeurHtg: product.priceHTG }} labels={{ text: t(lang, "pixels.consent.text"), accept: t(lang, "pixels.consent.accept"), refuse: t(lang, "pixels.consent.refuse"), privacy: t(lang, "pixels.consent.privacy") }} />}
      </main>
      <SiteFooter />
    </div>
  );
}
