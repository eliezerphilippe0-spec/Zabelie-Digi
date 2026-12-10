import type { I18nKey, Lang } from "@/lib/i18n";
import { estLangIndexee, type LangIndexee } from "@/lib/langue-url";
export type BuyingGuide = { slug: string; title: I18nKey; intro: I18nKey; sections: { title: I18nKey; body: I18nKey }[]; catalogue: string };
export const BUYING_GUIDES: BuyingGuide[] = [
  { slug: "acheter-en-haiti", title: "guides.objects.title", intro: "guides.objects.intro", catalogue: "/catalogue?univers=objets", sections: [
    { title: "guides.objects.check.title", body: "guides.objects.check.body" },
    { title: "product.handover.title", body: "guides.objects.handover.body" },
    { title: "aide.problem.receipt.title", body: "aide.problem.receipt.body" },
  ] },
  { slug: "produits-numeriques", title: "guides.digital.title", intro: "guides.digital.intro", catalogue: "/catalogue?univers=numerique", sections: [
    { title: "digital.title", body: "guides.digital.check.body" },
    { title: "digital.license", body: "guides.digital.license.body" },
    { title: "purchases.title", body: "guides.digital.access.body" },
  ] },
  { slug: "acheter-pour-un-proche", title: "guides.diaspora.title", intro: "guides.diaspora.intro", catalogue: "/catalogue?univers=objets", sections: [
    { title: "recipient.title", body: "guides.diaspora.prepare.body" },
    { title: "guides.payment.title", body: "guides.payment.body" },
    { title: "purchases.title", body: "recipient.authority" },
  ] },
];
export const guideHref = (lang: Lang, slug?: string) => `/guides/${lang}${slug ? `/${slug}` : ""}`;

/**
 * Canonique, hreflang et `robots` d'un guide — la règle de `metaLangue`
 * (`lib/langue-url.ts`) appliquée aux adresses `/guides/<lang>/…` : seules
 * `ht` et `fr` sont annoncées. Les versions `en`/`es` restent servies (leurs
 * liens existent) mais en `noindex, follow`, canonique vers le français.
 */
export function guideMeta(lang: Lang, slug?: string) {
  const servie: LangIndexee = estLangIndexee(lang) ? lang : "fr";
  return {
    alternates: {
      canonical: guideHref(servie, slug),
      languages: { ht: guideHref("ht", slug), fr: guideHref("fr", slug), "x-default": guideHref("fr", slug) },
    },
    robots: estLangIndexee(lang) ? undefined : { index: false, follow: true },
  };
}
