"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { normalizeSearch, researchLines } from "@/config/research-lines";
import type { Article } from "@/config/library";
import type { Lang } from "@/i18n/locales";
import { Arrow, GUTTER, Label } from "@/components/web/ui";
import { PublicationRows, type PublicationRowItem } from "@/components/web/library/publication-rows";
import { cn } from "@/lib/utils";

type Filter = "todo" | Article["line"];

export type PublicationIndexItem = PublicationRowItem & { search: string };

/** Espera tras la última tecla antes de filtrar: la lista no cambia con cada letra. */
const SEARCH_DELAY = 220;

/** Publicaciones por página. */
const PAGE_SIZE = 6;

const TEXT = {
  es: {
    all: "Todas",
    filterBy: "Filtrar por tema",
    filterNav: "Filtrar publicaciones por tema",
    noMatch: (query: string, inTopic: boolean) => `Ninguna publicación coincide con «${query}»${inTopic ? " en este tema" : ""}.`,
    clear: "Borrar búsqueda",
    searchLabel: "Buscar publicaciones por palabras",
    search: "Buscar",
    pages: "Páginas de publicaciones",
    pageOf: (current: string, pages: string) => `Página ${current} de ${pages}`,
    previous: "Página anterior",
    next: "Página siguiente",
    page: (n: number) => `Página ${n}`,
  },
  en: {
    all: "All",
    filterBy: "Filter by topic",
    filterNav: "Filter publications by topic",
    noMatch: (query: string, inTopic: boolean) => `No publications match “${query}”${inTopic ? " in this topic" : ""}.`,
    clear: "Clear search",
    searchLabel: "Search publications by keyword",
    search: "Search",
    pages: "Publication pages",
    pageOf: (current: string, pages: string) => `Page ${current} of ${pages}`,
    previous: "Previous page",
    next: "Next page",
    page: (n: number) => `Page ${n}`,
  },
};

type Text = (typeof TEXT)["es"];

/** Filtros por tema, buscador por palabras, índice de textos (patrón de «casos de éxito») y paginación. */
export function PublicationIndex({ items, lang = "es" }: { items: PublicationIndexItem[]; lang?: Lang }) {
  const t = TEXT[lang];
  const [filter, setFilter] = useState<Filter>("todo");
  const [page, setPage] = useState(1);
  // «input» es lo que hay escrito; «query», lo que ya se aplica a la lista tras una breve pausa.
  const [input, setInput] = useState("");
  const [query, setQuery] = useState("");
  // Altura que se reserva a la lista mientras hay una búsqueda, para que la página no salte al encoger.
  const [reserved, setReserved] = useState<number | null>(null);
  const top = useRef<HTMLElement>(null);
  const list = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const id = window.setTimeout(() => {
      setQuery(input);
      setPage(1);
    }, SEARCH_DELAY);
    return () => window.clearTimeout(id);
  }, [input]);

  // Cada palabra escrita tiene que aparecer en el texto de búsqueda, en cualquier orden.
  const matching = useMemo(() => {
    const words = normalizeSearch(query).split(/\s+/).filter(Boolean);
    return words.length === 0 ? items : items.filter((item) => words.every((word) => item.search.includes(word)));
  }, [query, items]);
  const visible = useMemo(() => (filter === "todo" ? matching : matching.filter((item) => item.line === filter)), [filter, matching]);
  const pages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const shown = visible.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  function chooseFilter(next: Filter) {
    setFilter(next);
    setPage(1);
  }

  function search(next: string) {
    if (next.trim() && reserved === null && list.current) setReserved(list.current.offsetHeight);
    setInput(next);
    // Borrar es inmediato; escribir espera a la pausa.
    if (!next.trim()) {
      setReserved(null);
      setQuery("");
      setPage(1);
    }
  }

  function goTo(next: number) {
    setPage(next);
    top.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const filters: { id: Filter; label: string; count: number }[] = [
    { id: "todo", label: t.all, count: matching.length },
    ...researchLines
      .map((line) => ({
        id: line.id,
        label: lang === "es" ? line.label : line.en.label,
        count: matching.filter((item) => item.line === line.id).length,
        total: items.filter((item) => item.line === line.id).length,
      }))
      // Los temas sin ninguna publicación no salen; los que se quedan sin resultados en una búsqueda
      // se atenúan pero siguen en su sitio, para que la fila de filtros no cambie de tamaño.
      .filter((item) => item.total > 0),
  ];

  return (
    <section ref={top} className={cn("flex-1 scroll-mt-20 border-b border-rule pt-[clamp(1.5rem,5vh,3.5rem)] pb-[clamp(1.5rem,5vh,3.5rem)]", GUTTER)}>
      <Label className="text-graphite">{t.filterBy}</Label>

      <div className="mt-5 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <nav aria-label={t.filterNav} className="flex flex-wrap items-center gap-2">
          {filters.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={filter === item.id}
              onClick={() => chooseFilter(item.id)}
              disabled={item.count === 0 && filter !== item.id}
              className={cn(
                "inline-flex items-center gap-2 border border-rule px-3 py-2 transition-[color,background-color,opacity] duration-300 disabled:pointer-events-none disabled:opacity-30",
                filter === item.id ? "bg-ink text-paper" : "hover:bg-ink hover:text-paper",
              )}
            >
              <Label>{item.label}</Label>
              <Label className="opacity-60">{String(item.count).padStart(2, "0")}</Label>
            </button>
          ))}
        </nav>
        <SearchBox value={input} onChange={search} t={t} />
      </div>

      <div ref={list} style={reserved === null ? undefined : { minHeight: reserved }}>
        {/* La clave solo cambia si cambian los resultados: entonces la lista entra con un fundido suave en vez de saltar. */}
        <div key={`${current}|${shown.map((item) => item.slug).join(",")}`} className="list-fade">
          {shown.length > 0 ? (
            <PublicationRows items={shown} lang={lang} className="mt-4" />
          ) : (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-y-[1.5px] border-rule py-8">
              <p className="text-[1.05rem] text-graphite">
                {t.noMatch(query.trim(), filter !== "todo")}
              </p>
              <button type="button" onClick={() => search("")} className="border border-rule px-3 py-2 transition-colors hover:bg-ink hover:text-paper">
                <Label>{t.clear}</Label>
              </button>
            </div>
          )}

          {pages > 1 ? <Pager current={current} pages={pages} onChange={goTo} t={t} /> : null}
        </div>
      </div>
    </section>
  );
}

function SearchBox({ value, onChange, t }: { value: string; onChange: (value: string) => void; t: Text }) {
  return (
    <div role="search" className="relative w-full lg:w-[min(24rem,32vw)] lg:shrink-0">
      <label htmlFor="buscar-publicaciones" className="sr-only">
        {t.searchLabel}
      </label>
      <svg viewBox="0 0 16 16" aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-graphite">
        <circle cx="6.75" cy="6.75" r="5" fill="none" stroke="currentColor" strokeWidth="1.4" />
        <path d="M10.5 10.5 15 15" stroke="currentColor" strokeWidth="1.4" />
      </svg>
      <input
        id="buscar-publicaciones"
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={t.search}
        autoComplete="off"
        className="h-[38px] w-full appearance-none rounded-none border border-rule bg-transparent pr-10 pl-9 text-[0.95rem] text-ink placeholder:text-graphite focus:bg-white focus:outline-none [&::-webkit-search-cancel-button]:hidden"
      />
      {value ? (
        <button
          type="button"
          aria-label={t.clear}
          onClick={() => onChange("")}
          className="absolute top-1/2 right-1 grid size-8 -translate-y-1/2 place-items-center text-graphite transition-colors hover:text-ink"
        >
          <svg viewBox="0 0 12 12" aria-hidden="true" className="size-3">
            <path d="M1 1l10 10M11 1 1 11" stroke="currentColor" strokeWidth="1.4" />
          </svg>
        </button>
      ) : null}
    </div>
  );
}

const PAGER_BUTTON =
  "grid size-11 place-items-center border border-rule transition-colors hover:bg-ink hover:text-paper disabled:pointer-events-none disabled:opacity-30";

function Pager({ current, pages, onChange, t }: { current: number; pages: number; onChange: (page: number) => void; t: Text }) {
  return (
    <nav aria-label={t.pages} className="mt-8 flex items-center justify-between gap-4">
      <Label className="text-graphite">
        {t.pageOf(String(current).padStart(2, "0"), String(pages).padStart(2, "0"))}
      </Label>
      <div className="flex items-center gap-2">
        <button type="button" aria-label={t.previous} disabled={current === 1} onClick={() => onChange(current - 1)} className={PAGER_BUTTON}>
          <Arrow className="rotate-180" />
        </button>
        <ol className="flex items-center gap-2">
          {pageList(current, pages).map((number, index) =>
            number === null ? (
              <li key={`gap-${index}`} aria-hidden="true" className="px-1">
                <Label className="text-graphite">…</Label>
              </li>
            ) : (
              <li key={number}>
                <button
                  type="button"
                  aria-label={t.page(number)}
                  aria-current={number === current ? "page" : undefined}
                  onClick={() => onChange(number)}
                  className={cn(PAGER_BUTTON, number === current && "bg-ink text-paper")}
                >
                  <Label>{String(number).padStart(2, "0")}</Label>
                </button>
              </li>
            ),
          )}
        </ol>
        <button type="button" aria-label={t.next} disabled={current === pages} onClick={() => onChange(current + 1)} className={PAGER_BUTTON}>
          <Arrow />
        </button>
      </div>
    </nav>
  );
}

/** Números visibles: primera, última y las vecinas de la actual; null marca un salto. */
function pageList(current: number, pages: number): (number | null)[] {
  if (pages <= 7) return Array.from({ length: pages }, (_, index) => index + 1);
  const keep = new Set([1, pages, current - 1, current, current + 1].filter((n) => n >= 1 && n <= pages));
  const sorted = [...keep].sort((a, b) => a - b);
  const list: (number | null)[] = [];
  sorted.forEach((n, index) => {
    if (index > 0 && n - sorted[index - 1] > 1) list.push(null);
    list.push(n);
  });
  return list;
}
