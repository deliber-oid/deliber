import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { lineLabel, reportBySlug, type Block } from "@/config/library";
import type { Lang } from "@/i18n/locales";
import { ACCENTS, Arrow, Label } from "@/components/web/ui";
import { PdfButton } from "@/components/web/library/download";
import { cn } from "@/lib/utils";

/**
 * Cuerpo del artículo. Usa solo HTML semántico (h2, h3, blockquote, figure, table),
 * que es lo que el RSS y Substack conservan mejor.
 */
/** Comillas y rótulos que cambian con el idioma. */
const TEXT = {
  es: { open: "«", close: "»", legend: "Leyenda", row: "Fila", report: "Informe completo", pages: "páginas", seeReport: "Ver el informe" },
  en: { open: "“", close: "”", legend: "Legend", row: "Row", report: "Full report", pages: "pages", seeReport: "See the report" },
};

type Text = (typeof TEXT)["es"];

export function ArticleBody({ blocks, lang = "es" }: { blocks: Block[]; lang?: Lang }) {
  const t = TEXT[lang];
  let firstParagraph = true;
  return (
    <div className="max-w-[68ch]">
      {blocks.map((block, index) => {
        const key = `${block.type}-${index}`;
        switch (block.type) {
          case "p": {
            const lead = firstParagraph;
            firstParagraph = false;
            return (
              <p
                key={key}
                className={cn(
                  "mt-6 first:mt-0",
                  lead ? "text-[clamp(1.2rem,1.6vw,1.45rem)] leading-snug text-ink" : "text-[1.0625rem] leading-[1.75] text-ink/85",
                )}
              >
                <Inline text={block.text} />
              </p>
            );
          }
          case "h2":
            return (
              <h2
                key={key}
                id={block.id}
                className="mt-14 scroll-mt-24 border-t border-rule pt-5 text-[clamp(1.6rem,2.4vw,2.2rem)] leading-[0.98] font-normal tracking-[-0.02em] uppercase"
              >
                {block.text}
              </h2>
            );
          case "h3":
            return (
              <h3 key={key} className="mt-10 text-[1.3rem] leading-tight font-medium tracking-[-0.01em]">
                {block.text}
              </h3>
            );
          case "quote":
            if (block.pull) return <PullQuote key={key} text={block.text} cite={block.cite} />;
            return (
              <blockquote key={key} className="my-10 border-l-[3px] border-vermilion pl-6">
                <p className="text-[clamp(1.35rem,2vw,1.75rem)] leading-snug tracking-[-0.01em] text-ink">
                  {t.open}
                  {block.text}
                  {t.close}
                </p>
                {block.cite ? (
                  <footer className="mt-4">
                    <Label className="text-graphite">{block.cite}</Label>
                  </footer>
                ) : null}
              </blockquote>
            );
          case "list": {
            const Tag = block.ordered ? "ol" : "ul";
            return (
              <Tag
                key={key}
                className={cn("mt-6 space-y-3 text-[1.0625rem] leading-[1.65] text-ink/85", block.ordered && "list-decimal pl-6 marker:text-graphite")}
              >
                {block.items.map((item) =>
                  block.ordered ? (
                    <li key={item} className="pl-1">
                      <Inline text={item} />
                    </li>
                  ) : (
                    <li key={item} className="flex items-start gap-3">
                      <span className="mt-[0.6em] size-1.5 shrink-0 bg-ink" aria-hidden="true" />
                      <span>
                        <Inline text={item} />
                      </span>
                    </li>
                  ),
                )}
              </Tag>
            );
          }
          case "figure":
            return (
              <figure key={key} className="my-10">
                <div className="overflow-hidden border border-rule">
                  <img src={block.src} alt={block.alt} loading="lazy" className="block h-auto w-full" />
                </div>
                <figcaption className="mt-3 text-sm leading-relaxed text-graphite">{block.caption}</figcaption>
              </figure>
            );
          case "table":
            return (
              <figure key={key} className="my-10 overflow-x-auto">
                <table className="w-full min-w-[32rem] border-collapse text-left text-[0.95rem]">
                  <caption className="mb-3 caption-top text-left text-sm leading-relaxed text-graphite">{block.caption}</caption>
                  <thead>
                    <tr className="border-y-[1.5px] border-rule">
                      {block.head.map((cell) => (
                        <th key={cell} scope="col" className="py-3 pr-4 font-normal whitespace-nowrap">
                          <Label>{cell}</Label>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {block.rows.map((row) => (
                      <tr key={row.join("|")} className="border-b border-rule/25 last:border-rule">
                        {row.map((cell, cellIndex) => (
                          <td
                            key={`${cell}-${cellIndex}`}
                            className={cn("py-3 pr-4", cellIndex === 0 ? "text-ink" : "text-ink/80 tabular-nums", cell.length < 14 && "whitespace-nowrap")}
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </figure>
            );
          case "report":
            return lang === "es" ? <ReportCallout key={key} slug={block.slug} t={t} /> : null;
          case "stats":
            return <Stats key={key} block={block} />;
          case "flow":
            return <Flow key={key} block={block} />;
          case "cards":
            return <Cards key={key} block={block} />;
          case "bars":
            return <Bars key={key} block={block} t={t} />;
          case "references":
            return <References key={key} block={block} />;
        }
      })}
    </div>
  );
}

/** Aviso dentro del texto: el informe completo y su PDF. */
function ReportCallout({ slug, t }: { slug: string; t: Text }) {
  const report = reportBySlug(slug);
  if (!report) return null;
  return (
    <aside className="my-12 bg-ink p-[clamp(1.25rem,2.4vw,2rem)] text-paper">
      <div className="flex items-center justify-between gap-4">
        <Label className="text-paper/60">
          {t.report} · {lineLabel(report.line)}
        </Label>
        <span className="size-3 rounded-full bg-leaf" aria-hidden="true" />
      </div>
      <p className="mt-8 text-[clamp(1.4rem,2vw,1.8rem)] leading-[1] tracking-[-0.02em] uppercase">{report.title}</p>
      <p className="mt-3 text-sm leading-relaxed text-paper/70">
        {report.subtitle}. {report.pages} {t.pages}.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          href={`/investigacion/${report.slug}`}
          className="group inline-flex h-11 items-center gap-4 border border-paper bg-paper px-4 font-label text-[11px] tracking-[0.14em] text-ink uppercase transition-colors hover:bg-transparent hover:text-paper"
        >
          {t.seeReport}
          <Arrow className="transition-transform group-hover:translate-x-1" />
        </Link>
        <PdfButton href={report.pdf.href} tone="paper" className="border-paper/40 bg-transparent text-paper hover:bg-paper hover:text-ink" />
      </div>
    </aside>
  );
}

/* ——— Piezas gráficas ——— */

type Of<T extends Block["type"]> = Extract<Block, { type: T }>;

/** `_texto_` → cursiva. Lo demás se queda tal cual. */
function Inline({ text }: { text: string }) {
  const parts = text.split(/(_[^_\s][^_]*_)/g);
  return (
    <>
      {parts.map((part, index) =>
        part.length > 2 && part.startsWith("_") && part.endsWith("_") ? <em key={index}>{part.slice(1, -1)}</em> : <Fragment key={index}>{part}</Fragment>,
      )}
    </>
  );
}

/** Cabecera común de las piezas: filete grueso, marca de color y, si lo hay, título. */
function PieceTitle({ children, accent = "bg-vermilion" }: { children?: ReactNode; accent?: string }) {
  if (!children) return null;
  return (
    <div className="flex items-start justify-between gap-4 border-t-[1.5px] border-rule pt-4">
      <p className="text-[1.15rem] leading-tight font-medium tracking-[-0.01em] text-ink">{children}</p>
      <span className={cn("mt-1 size-3 shrink-0", accent)} aria-hidden="true" />
    </div>
  );
}

/** Frase destacada: grande, entre filetes, con la marca bermellón. */
function PullQuote({ text, cite }: { text: string; cite?: string }) {
  return (
    <figure className="my-14 border-y-[1.5px] border-rule py-8">
      <span className="block size-4 rounded-full bg-vermilion" aria-hidden="true" />
      <blockquote className="mt-6">
        <p
          className={cn(
            "leading-[1.02] tracking-[-0.02em] text-balance text-ink uppercase",
            text.length > 120 ? "text-[clamp(1.35rem,2vw,1.8rem)]" : "text-[clamp(1.6rem,2.8vw,2.5rem)]",
          )}
        >
          {text}
        </p>
      </blockquote>
      {cite ? (
        <figcaption className="mt-5">
          <Label className="text-graphite">{cite}</Label>
        </figcaption>
      ) : null}
    </figure>
  );
}

/** Cifras destacadas. */
function Stats({ block }: { block: Of<"stats"> }) {
  const cols = block.items.length >= 3 ? "sm:grid-cols-3" : block.items.length === 2 ? "sm:grid-cols-2" : "";
  return (
    <figure className="my-12">
      <PieceTitle accent="rounded-full bg-ochre">{block.title}</PieceTitle>
      <dl className={cn("grid border-t border-l border-rule", cols)}>
        {block.items.map((item) => (
          <div key={item.value + item.label} className="flex flex-col border-r border-b border-rule p-5">
            <dt className="sr-only">{item.label}</dt>
            <dd className="text-[clamp(2.6rem,4.4vw,3.8rem)] leading-[0.9] tracking-[-0.035em] text-ink tabular-nums">{item.value}</dd>
            <dd className="mt-4 flex-1 text-[0.95rem] leading-snug text-ink/80">{item.label}</dd>
            <dd className="mt-5">
              <Label className="text-graphite">{item.source}</Label>
            </dd>
          </div>
        ))}
      </dl>
    </figure>
  );
}

/** Secuencia causal: cajas encadenadas por flechas; la última, en negativo, es el resultado. */
function Flow({ block }: { block: Of<"flow"> }) {
  const last = block.steps.length - 1;
  return (
    <figure className="my-12">
      <PieceTitle accent="bg-leaf">{block.title}</PieceTitle>
      <ol className={cn("grid gap-y-6 sm:gap-y-0", block.steps.length === 4 ? "sm:grid-cols-4" : "sm:grid-cols-3")}>
        {block.steps.map((step, index) => (
          <li
            key={step.title}
            className={cn("relative flex flex-col border border-rule p-4 sm:-ml-px sm:px-5", index === last ? "bg-ink text-paper" : "bg-transparent")}
          >
            <Label className={index === last ? "text-paper/60" : "text-graphite"}>{String(index + 1).padStart(2, "0")}</Label>
            <p className="mt-6 text-[1.05rem] leading-[1.05] tracking-[-0.01em] uppercase">{step.title}</p>
            <p className={cn("mt-3 text-sm leading-snug", index === last ? "text-paper/75" : "text-ink/75")}>{step.body}</p>
            {index < last ? (
              <span
                className="absolute -bottom-[1.15rem] left-1/2 z-10 grid size-7 -translate-x-1/2 rotate-90 place-items-center rounded-full border border-rule bg-paper text-ink sm:top-1/2 sm:-right-[0.95rem] sm:bottom-auto sm:left-auto sm:translate-x-0 sm:-translate-y-1/2 sm:rotate-0"
                aria-hidden="true"
              >
                <Arrow className="w-3.5" />
              </span>
            ) : null}
          </li>
        ))}
      </ol>
      <figcaption className="mt-3 text-sm leading-relaxed text-graphite">{block.caption}</figcaption>
    </figure>
  );
}

/** Fichas con su clave. */
function Cards({ block }: { block: Of<"cards"> }) {
  const three = block.items.length === 3;
  return (
    <figure className="my-12">
      <PieceTitle accent="bg-rose">{block.title}</PieceTitle>
      <ul className={cn("grid border-t border-l border-rule", three ? "sm:grid-cols-3" : "sm:grid-cols-2")}>
        {block.items.map((item, index) => (
          <li key={item.kicker} className="flex flex-col border-r border-b border-rule p-5">
            <div className="flex items-center justify-between gap-3">
              <span className="text-[1.6rem] leading-none tracking-[-0.03em] text-ink tabular-nums">{item.kicker}</span>
              <span className={cn("size-2.5 shrink-0", ACCENTS[index % 4], index % 2 === 0 && "rounded-full")} aria-hidden="true" />
            </div>
            <p className="mt-6 text-[1.05rem] leading-[1.05] tracking-[-0.01em] uppercase">{item.title}</p>
            <p className="mt-3 text-[0.95rem] leading-snug text-ink/75">{item.body}</p>
          </li>
        ))}
      </ul>
      {block.caption ? <figcaption className="mt-3 text-sm leading-relaxed text-graphite">{block.caption}</figcaption> : null}
    </figure>
  );
}

/**
 * Barras horizontales desde cero, en uno o varios paneles con las mismas filas.
 * La fila destacada va en bermellón; el resto, en tinta. Los valores van en texto, nunca en el color de la serie.
 * Cada fila lleva su dato en un tooltip nativo y el gráfico entero tiene su tabla para lectores de pantalla.
 */
function Bars({ block, t }: { block: Of<"bars">; t: Text }) {
  const multi = block.panels.length > 1;
  return (
    <figure className="my-12">
      <PieceTitle accent="bg-vermilion">{block.title}</PieceTitle>
      {block.legend ? (
        <ul className="flex flex-wrap gap-x-6 gap-y-2" aria-label={t.legend}>
          <li className="flex items-center gap-2 text-sm text-ink/80">
            <span className="h-2.5 w-4 rounded-r-[3px] bg-ink" aria-hidden="true" />
            {block.legend.base}
          </li>
          <li className="flex items-center gap-2 text-sm text-ink/80">
            <span className="h-2.5 w-4 rounded-r-[3px] bg-vermilion" aria-hidden="true" />
            {block.legend.highlight}
          </li>
        </ul>
      ) : null}
      <div className={cn("mt-5 grid gap-x-8 gap-y-8", multi && "sm:grid-cols-2")} aria-hidden="true">
        {block.panels.map((panel) => (
          <div key={panel.title}>
            <Label className="text-graphite">{panel.title}</Label>
            <div className="mt-3 space-y-[2px]">
              {panel.rows.map((row) => (
                <div
                  key={row.label}
                  title={`${row.label}: ${row.display}${row.note ? ` (${row.note})` : ""}`}
                  className={cn(
                    "grid items-center gap-3 py-1.5 transition-colors hover:bg-ink/[0.06]",
                    multi ? "grid-cols-[5.5rem_1fr_3.6rem]" : "grid-cols-[minmax(7rem,12rem)_1fr_3.6rem]",
                  )}
                >
                  <span className={cn("text-sm leading-tight", row.highlight ? "font-medium text-ink" : "text-ink/80")}>{row.label}</span>
                  <span className="relative h-3 border-l border-rule/40">
                    <span
                      className={cn("absolute inset-y-0 left-0 rounded-r-[4px]", row.highlight ? "bg-vermilion" : "bg-ink")}
                      style={{ width: `${Math.min(100, (row.value / panel.max) * 100)}%` }}
                    />
                  </span>
                  <span className={cn("text-right text-sm tabular-nums", row.highlight ? "font-medium text-ink" : "text-ink/80")}>
                    {row.display}
                    {row.note ? <span className="block text-[11px] leading-tight text-graphite">{row.note}</span> : null}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      {/* Tabla sólo para lectores de pantalla. Va dentro de un div: una <table> con sr-only no recorta
          su contenido y ensancha la página con un hueco en blanco a la derecha. */}
      <div className="sr-only">
        <table>
          <caption>{block.caption}</caption>
          <thead>
            <tr>
              <th scope="col">{t.row}</th>
              {block.panels.map((panel) => (
                <th key={panel.title} scope="col">
                  {panel.title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {block.panels[0].rows.map((row, rowIndex) => (
              <tr key={row.label}>
                <th scope="row">{row.label}</th>
                {block.panels.map((panel) => {
                  const cell = panel.rows[rowIndex];
                  return <td key={panel.title}>{cell ? `${cell.display}${cell.note ? ` (${cell.note})` : ""}` : ""}</td>;
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <figcaption className="mt-4 text-sm leading-relaxed text-graphite">{block.caption}</figcaption>
    </figure>
  );
}

/** Bibliografía: sangría francesa, cuerpo pequeño y enlaces a la fuente. */
function References({ block }: { block: Of<"references"> }) {
  return (
    <ul className="mt-6 space-y-3 text-[0.9rem] leading-relaxed text-ink/80">
      {block.items.map((item) => (
        <li key={item.text} className="pl-6 -indent-6 text-pretty">
          <Inline text={keepRanges(item.text)} />
          {item.href ? (
            <>
              {" "}
              <a
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-graphite underline decoration-rule/30 underline-offset-2 hover:text-ink"
              >
                <ReferenceUrl href={item.href} />
              </a>
            </>
          ) : null}
        </li>
      ))}
    </ul>
  );
}

/**
 * Dirección de una referencia, sin letras sueltas en otra línea:
 * las cortas no se parten nunca (saltan enteras de línea); las largas solo se parten tras cada «/».
 */
function ReferenceUrl({ href }: { href: string }) {
  const text = href.replace(/^https?:\/\//, "").replace(/\/$/, "");
  if (text.length <= 48) return <span className="whitespace-nowrap">{text}</span>;
  const parts = text.split("/");
  return (
    <>
      {parts.map((part, index) => (
        <Fragment key={index}>
          <span className="whitespace-nowrap">
            {part}
            {index < parts.length - 1 ? "/" : ""}
          </span>
          {index < parts.length - 1 ? <wbr /> : null}
        </Fragment>
      ))}
    </>
  );
}

/** Intervalos como «969–981» o «2007-2023»: une el guion a sus números para que la línea no se corte ahí. */
function keepRanges(text: string): string {
  return text.replace(/(\d)([–-])(\d)/g, "$1\u2060$2\u2060$3");
}
