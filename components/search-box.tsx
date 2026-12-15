"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Icone } from "@/components/icone";
import { Prix } from "@/components/prix";
import { suggerer, type Apercu } from "@/lib/decouvertes";
import { cleMot } from "@/lib/recherche-synonymes";

/**
 * Recherche avec suggestions de rayons — le seul résultat garanti à
 * catalogue vide.
 *
 * La recherche plein texte reste un GET vers /catalogue (0 JS requis pour
 * soumettre — le formulaire fonctionne sans hydratation). La couche cliente
 * n'AJOUTE que la suggestion : dès 2 caractères, les rayons actifs dont le
 * libellé contient la saisie deviennent des liens directs. À catalogue vide,
 * c'est la différence entre « 0 résultat » et « voici le rayon qui t'attend ».
 *
 * Composant client → libellés en PROPS, jamais `t()` (règle lib/i18n.ts,
 * vérifiée par tests/i18n-client-discipline.test.ts). Les suggestions
 * arrivent déjà À PLAT du serveur : aucune donnée Supabase ne transite ici.
 *
 * Accessibilité : la liste est un simple groupe de liens focusables au Tab,
 * annoncée par `aria-label`, retirée du flux quand vide. Pas de listbox ARIA
 * complète — des liens ordinaires se comprennent mieux qu'un widget imité.
 */
export type SearchSuggestion = { href: string; label: string };

export function SearchBox({
  placeholder,
  submitLabel,
  suggestionsLabel,
  offres,
  offresLabel,
  items,
  initialQuery = "",
  pending = false,
  filters = {},
  compact = false,
  variant = "default",
}: {
  initialQuery?: string;
  /** Le contenu en cours de chargement ne connaît pas encore les filtres. */
  pending?: boolean;
  filters?: Record<string, string>;
  placeholder: string;
  submitLabel: string;
  /** Titre du groupe de suggestions, ex. « Kategori yo ». */
  suggestionsLabel: string;
  offres?: Apercu[];
  offresLabel?: string;
  items: SearchSuggestion[];
  /** Variante en-tête (hauteur réduite). */
  compact?: boolean;
  /**
   * `header` (accueil premium §4.1) : posée sur le chrome sombre de l'en-tête.
   * Le champ est une surface pleine, le bouton n'est plus qu'une loupe — le
   * libellé reste, en `aria-label`, pour le lecteur d'écran.
   */
  variant?: "default" | "header";
}) {
  const [saisie, setSaisie] = useState(initialQuery);
  const [ouvert, setOuvert] = useState(false);
  const groupeId = useId();
  const menu = useRef<HTMLElement>(null);

  const suggestions = useMemo(() => {
    const q = cleMot(saisie);
    if (q.length < 2) return [];
    return items.filter((i) => cleMot(i.label).includes(q)).slice(0, 6);
  }, [saisie, items]);
  const pistes = useMemo(() => ouvert && offres ? suggerer(saisie, offres) : [], [ouvert, saisie, offres]);
  const visible = ouvert && !pending && (suggestions.length > 0 || pistes.length > 0);

  // Le clavier peut masquer le bas de la page sans modifier 100dvh.
  // Le menu reste défilable dans l'espace réellement visible sous le champ.
  useEffect(() => {
    const liste = menu.current;
    const vue = window.visualViewport;
    if (!visible || !liste || !vue) return;
    const barre = document.querySelector<HTMLElement>(".barre-nav");
    let frame = 0;
    function ajuster() {
      frame = 0;
      if (!liste || !vue) return;
      const bas = vue.offsetTop + vue.height;
      const limite = barre?.offsetHeight ? Math.min(bas, barre.getBoundingClientRect().top) : bas;
      const place = Math.floor(limite - liste.getBoundingClientRect().top - 4);
      liste.style.maxHeight = `min(55dvh, ${Math.max(44, place)}px)`;
    }
    function planifier() {
      if (!frame) frame = requestAnimationFrame(ajuster);
    }
    ajuster();
    vue.addEventListener("resize", planifier);
    vue.addEventListener("scroll", planifier);
    window.addEventListener("scroll", planifier, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      vue.removeEventListener("resize", planifier);
      vue.removeEventListener("scroll", planifier);
      window.removeEventListener("scroll", planifier);
    };
  }, [visible]);

  return (
    <div className={`relative min-w-0 flex-1 ${variant === "header" ? "marketplace-header-search" : ""}`}
      onKeyDown={e => {
        if (e.key === "Escape" && visible) {
          e.currentTarget.querySelector<HTMLInputElement>("input[name=q]")?.focus();
          setOuvert(false);
        }
      }}
      onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setOuvert(false); }}>
      <form action="/catalogue" role={variant === "header" ? "search" : undefined} aria-busy={pending} className="relative flex gap-2">
        {Object.entries(filters).map(([name, value]) => <input key={name} type="hidden" name={name} value={value} />)}
        <input
          disabled={pending}
          name="q"
          enterKeyHint="search"
          value={saisie}
          onFocus={() => setOuvert(true)}
          onChange={(e) => { setSaisie(e.target.value); setOuvert(true); }}
          placeholder={placeholder}
          aria-label={placeholder}
          aria-controls={visible ? groupeId : undefined}
          className={`min-h-11 min-w-0 flex-1 rounded-xl border px-4 text-base focus:border-accent ${
            variant === "header"
              ? "border-transparent bg-surface text-cloud placeholder:text-mist pr-14"
              : "border-line bg-ink/40"
          } ${compact ? "py-2" : "py-3"}`}
        />
        {variant === "header" ? (
          <button
            type="submit"
            aria-label={submitLabel}
            disabled={pending}
            title={submitLabel}
            className="absolute right-0 inset-y-0 inline-flex min-h-11 min-w-11 w-12 items-center justify-center rounded-xl text-cloud active:scale-[0.97]"
          >
            <Icone taille={20}>
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3.5-3.5" />
            </Icone>
          </button>
        ) : (
        <button
          disabled={pending}
          type="submit"
          /* SECONDAIRE, et c'est une règle : le CHROME ne porte jamais
             l'accent primaire. Cette barre est collante, donc présente sur
             tous les écrans — un bouton orange permanent en ferait l'action
             la plus voyante de chaque page, y compris de celles qui ont la
             leur. Mesuré le 2026-08-17 : sur /catalogue, ce bouton et la
             recherche de la page étaient visibles ENSEMBLE, à 268 px, l'un
             orange et l'autre crème. Deux primaires sur un écran ne
             hiérarchisent rien. */
          className={`bouton bouton-secondaire ${compact ? "bouton-compact" : ""}`}
        >
          {submitLabel}
        </button>
        )}
      </form>

      {visible && (
        <nav
          ref={menu}
          id={groupeId}
          aria-label={pistes.length ? offresLabel : suggestionsLabel}
          className="absolute inset-x-0 top-full z-(--z-drawer) mt-1 max-h-[55dvh] overflow-y-auto overscroll-contain rounded-xl border border-line bg-surface p-2 text-cloud shadow-lg"
        >
          {pistes.length > 0 && <p className="px-2 pb-1 text-xs font-semibold text-mist">{offresLabel}</p>}
          {pistes.map(p => <Link key={p.href} href={p.href} prefetch={false}
            className="flex min-h-11 items-center justify-between gap-2 rounded-lg px-2 py-2 text-sm hover:bg-surface-neutral">
            <span className="min-w-0 break-words">{p.title}<span className="block text-xs text-mist">{p.creator}</span></span>
            <Prix montant={p.priceHTG} className="shrink-0" />
          </Link>)}
          {suggestions.length > 0 && <p className="px-2 pb-1 text-xs uppercase tracking-wide text-mist">
            {suggestionsLabel}
          </p>}
          {suggestions.map((s) => (
            <Link
              key={s.href}
              href={s.href}
              prefetch={false}
              className="flex min-h-11 items-center rounded-lg px-2 py-2.5 text-sm text-cloud hover:bg-surface-neutral"
            >
              {s.label}
            </Link>
          ))}
        </nav>
      )}
    </div>
  );
}
