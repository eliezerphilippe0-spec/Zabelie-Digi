import Link from "next/link";
import { DepartmentIcon } from "@/components/department-icons";
import { rayonsDuMenu, type RayonMenu } from "@/lib/taxonomy";
import { cheminLocalise } from "@/lib/langue-url";
import type { Lang } from "@/lib/i18n";

/** Les univers restent accessibles même vides. Les catégories détaillées
 * s'ajoutent lorsqu'au moins `SEUIL_RAYONS_MENU` d'entre elles contiennent des
 * offres (`rayonsDuMenu`). Défilement natif sans JS ; le fondu du bord droit
 * qui signale la suite est en CSS (`.menu-rubriques`, `marketplace-header.css`).
 *
 * UN SEUL HABILLAGE, sur toutes les pages (décision porteur du 2026-11-28) :
 * texte simple, page active soulignée et en gras. Il vivait en exception de
 * `.editorial-page` (accueil, catalogue, `/vendre`) pendant que les autres
 * pages gardaient des pastilles. Le trait de l'état actif est de la couleur du
 * texte, jamais orange (réservé à l'action principale, `DESIGN-SYSTEM.md`).
 */
export function CategoryChips({ rayons, labels, links, activeHref, lang }: {
  rayons: RayonMenu[];
  /** Langue servie : les liens visent l'adresse préfixée (`/fr/catalogue`),
   * la canonique. L'état actif reste comparé sur le chemin SANS préfixe. */
  lang: Lang;
  labels: { all: string; more: string; nav: string };
  links: { href: string; label: string; note?: string }[];
  activeHref?: string;
}) {
  const pleins = rayonsDuMenu(rayons);
  const desVides = rayons.some((r) => r.vide);
  const style = (href: string) => `inline-flex min-h-11 items-center gap-1.5 border-b-2 px-3 text-sm text-on-chrome active:scale-[0.97] ${activeHref === href ? "border-on-chrome font-semibold" : "border-transparent font-medium hover:border-on-chrome/60"}`;
  return <nav aria-label={labels.nav} className="header-fold menu-rubriques -mx-3 overflow-x-auto px-3 pb-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
    <ul className="flex items-center gap-2 whitespace-nowrap">
      <li><Link href={cheminLocalise("/catalogue", lang)} aria-current={activeHref === "/catalogue" ? "page" : undefined} className={style("/catalogue")}>{labels.all}</Link></li>
      {links.map((link) => <li key={link.href}><Link href={cheminLocalise(link.href, lang)} aria-current={activeHref === link.href ? "page" : undefined} className={style(link.href)}>{link.label}{link.note && <span className="border-l border-on-chrome/25 pl-1.5 text-xs">{link.note}</span>}</Link></li>)}
      {pleins.map((r) => (
        <li key={r.slug}><Link href={cheminLocalise(r.href, lang)} className={style(r.href)}><DepartmentIcon slug={r.slug} taille={16} className="stroke-on-chrome" />{r.label}</Link></li>
      ))}
      {desVides && (<li className="pl-1 text-xs text-on-chrome">{labels.more}</li>)}
    </ul>
  </nav>;
}
