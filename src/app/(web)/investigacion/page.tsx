import type { Metadata } from "next";
import Link from "next/link";
import { CONTACT_MAILTO } from "@/config/web-content";
import { notFound } from "next/navigation";
import { SUBSTACK_URL, lineById, researchLines, sortedReports, type Report } from "@/config/library";
import { SHOW_RESEARCH, SITE_TITLE, SITE_URL, pageOpenGraph } from "@/config/product";
import { formatCalendarDate } from "@/lib/format-date";
import { ACCENTS, Arrow, ArrowLink, CELL, CellGrid, GUTTER, H2, Index, Label, PageHero, Section, arrowButtonClass } from "@/components/web/ui";
import { PdfButton } from "@/components/web/library/download";
import { JsonLd } from "@/components/web/library/json-ld";
import { ORGANIZATION_ID, websiteId } from "@/lib/structured-data";
import { ReportCover } from "@/components/web/library/report-cover";
import { cn } from "@/lib/utils";

/** Mientras no haya ningún informe publicado, la página anuncia el primero. */
const IN_PREPARATION = sortedReports().length === 0;

const DESCRIPTION = IN_PREPARATION
  ? "El observatorio prepara su primer informe. Se publicará aquí completo, con resumen, hallazgos clave, metodología y el PDF para descargar y citar."
  : "Informes completos del observatorio con resumen ejecutivo, hallazgos clave, metodología y DOI, y el documento en PDF para descargar.";

export const metadata: Metadata = {
  title: "Investigación",
  description: DESCRIPTION,
  alternates: { canonical: "/investigacion" },
  openGraph: pageOpenGraph("Investigación", "/investigacion", DESCRIPTION),
};

export default function InvestigacionPage() {
  if (!SHOW_RESEARCH) notFound();
  if (IN_PREPARATION) return <FirstReportInPreparation />;

  const reports = sortedReports();
  const [latest, ...rest] = reports;

  return (
    <div className="overflow-x-hidden">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: "Investigación",
          url: `${SITE_URL}/investigacion`,
          isPartOf: { "@id": websiteId("es") },
          publisher: { "@id": ORGANIZATION_ID },
          hasPart: reports.map((report) => ({ "@type": "Report", name: report.title, url: `${SITE_URL}/investigacion/${report.slug}` })),
        }}
      />

      <PageHero
        eyebrow="Investigación"
        title="Informes completos, para leer y descargar"
        subtitle="Cada informe tiene su página con el resumen, los hallazgos clave y el índice, y el documento completo en PDF. Para citarlo, lleva DOI."
        motif="consensus"
      >
        {latest ? <ArrowLink href={`/investigacion/${latest.slug}`}>Último informe</ArrowLink> : null}
        <ArrowLink href="/publicaciones" tone="line">
          Ver publicaciones
        </ArrowLink>
      </PageHero>

      {latest ? <FeaturedReport report={latest} /> : null}

      {rest.length > 0 ? (
        <Section eyebrow="Archivo" title="Todos los informes" lead="Ordenados del más reciente al más antiguo.">
          <ul>
            {rest.map((report) => (
              <ReportRow key={report.slug} report={report} />
            ))}
          </ul>
        </Section>
      ) : null}

      <Section eyebrow="Líneas" title="Cuatro preguntas que seguimos" lead="Cada informe pertenece a una línea estable del observatorio.">
        <CellGrid cols={4}>
          {researchLines.map((line, index) => {
            const count = reports.filter((report) => report.line === line.id).length;
            return (
              <article key={line.id} className={cn(CELL, "flex min-h-[15rem] flex-col p-[clamp(1.25rem,2.2vw,2.25rem)]")}>
                <div className="flex items-center justify-between">
                  <Index n={index + 1} />
                  <span className={cn("size-3", ACCENTS[index % ACCENTS.length], index % 2 === 0 ? "rounded-full" : "")} aria-hidden="true" />
                </div>
                <h3 className="mt-auto pt-10 text-[1.5rem] leading-[1.02] font-normal tracking-[-0.02em] uppercase">{line.label}</h3>
                <p className="mt-3 text-[0.95rem] leading-relaxed text-graphite">{line.description}</p>
                <Label className="mt-6 text-graphite">
                  {count === 0 ? "En preparación" : `${String(count).padStart(2, "0")} ${count === 1 ? "informe" : "informes"}`}
                </Label>
              </article>
            );
          })}
        </CellGrid>
      </Section>
    </div>
  );
}

function FeaturedReport({ report }: { report: Report }) {
  return (
    <section className="grid border-b border-rule lg:grid-cols-[minmax(0,0.42fr)_minmax(0,1fr)]">
      <Link
        href={`/investigacion/${report.slug}`}
        className="group relative block min-h-[24rem] overflow-hidden border-b border-rule bg-ink lg:border-r lg:border-b-0"
        aria-label={report.title}
      >
        <img
          src={report.cover.src}
          alt={report.cover.alt}
          className="absolute inset-0 h-full w-full object-cover opacity-70 grayscale transition-[filter,opacity] duration-500 group-hover:opacity-100 group-hover:grayscale-0"
        />
        <ReportCover report={report} />
      </Link>

      <div className={cn("flex flex-col py-[clamp(1.5rem,4vh,3rem)]", GUTTER)}>
        <Label className="text-graphite">
          Último informe · {lineById(report.line)?.label} · <time dateTime={report.date}>{formatCalendarDate(report.date)}</time>
        </Label>
        <h2 className={cn(H2, "mt-5 max-w-[18ch]")}>{report.title}</h2>
        <p className="mt-4 max-w-[52ch] text-[1.15rem] leading-snug text-ink">{report.subtitle}</p>
        <p className="mt-4 max-w-[62ch] text-base leading-relaxed text-graphite">{report.summary[0]}</p>

        <dl className="mt-8 grid max-w-[40rem] grid-cols-3 border-y border-rule">
          {[
            { term: "Extensión", value: `${report.pages} págs.` },
            { term: "Formato", value: report.pdf.size },
            { term: "DOI", value: report.doi ?? "—" },
          ].map((item, index) => (
            <div key={item.term} className={cn("py-3 pr-3", index > 0 && "border-l border-rule pl-3")}>
              <dt>
                <Label className="text-graphite">{item.term}</Label>
              </dt>
              <dd className="mt-2 truncate text-sm">{item.value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-8 flex flex-wrap gap-3 lg:mt-auto lg:pt-8">
          <ArrowLink href={`/investigacion/${report.slug}`}>Leer el resumen</ArrowLink>
          <PdfButton href={report.pdf.href} tone="line" />
        </div>
      </div>
    </section>
  );
}

function ReportRow({ report }: { report: Report }) {
  return (
    <li className="group relative grid gap-4 border-b border-rule py-6 last:border-b-0 lg:grid-cols-[7rem_minmax(0,1fr)_12rem_auto] lg:items-center lg:gap-6 lg:py-5 px-[clamp(1.25rem,2.5vw,2.5rem)]">
      <time dateTime={report.date} className="text-[clamp(1.5rem,2.2vw,2.4rem)] leading-none font-medium tracking-[-0.03em] tabular-nums">
        {report.date.slice(0, 4)}
      </time>
      <Link href={`/investigacion/${report.slug}`} className="min-w-0">
        <span className="block text-[clamp(1.35rem,2vw,2rem)] leading-[1] tracking-[-0.02em] uppercase group-hover:underline">{report.title}</span>
        <span className="mt-2 block text-sm leading-relaxed text-graphite">{report.subtitle}</span>
      </Link>
      <div className="flex flex-wrap gap-x-4 gap-y-1 lg:block lg:space-y-1.5">
        <Label className="block text-ink">{lineById(report.line)?.label}</Label>
        <Label className="block text-graphite">
          {report.pages} págs. · {report.pdf.size.replace("PDF · ", "")}
        </Label>
      </div>
      <div className="flex flex-wrap gap-2">
        <Link
          href={`/investigacion/${report.slug}`}
          aria-label={`Ver ${report.title}`}
          className="grid size-11 place-items-center border border-rule transition-colors hover:bg-ink hover:text-paper"
        >
          <Arrow />
        </Link>
        <PdfButton href={report.pdf.href} tone="line">
          PDF
        </PdfButton>
      </div>
    </li>
  );
}

/* ——— Antes del primer informe ——— */

/** Lo que tendrá cada informe: es la plantilla de las páginas de informe. */
const reportParts = [
  { title: "Resumen ejecutivo", body: "Lo esencial en unos párrafos, para quien no va a leer el documento entero." },
  { title: "Hallazgos clave", body: "Los resultados principales, uno a uno y explicados en claro." },
  { title: "Metodología", body: "De dónde salen los datos y cómo se han analizado, para poder comprobarlo." },
  { title: "PDF completo y DOI", body: "El documento entero para descargar, con un identificador permanente para citarlo." },
];

function FirstReportInPreparation() {
  return (
    <div className="overflow-x-hidden">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: "Investigación",
          url: `${SITE_URL}/investigacion`,
          isPartOf: { "@id": websiteId("es") },
        }}
      />

      <PageHero
        eyebrow="Investigación"
        title="Nuestro primer informe, en preparación"
        subtitle="Estamos trabajando en el primer informe del observatorio. Cuando esté listo lo publicaremos aquí completo, con su resumen y el PDF para descargar."
        motif="consensus"
      >
        <a href={SUBSTACK_URL} target="_blank" rel="noopener" className={arrowButtonClass("ink")}>
          Avísame cuando salga
          <Arrow className="transition-transform duration-200 group-hover:translate-x-1" />
        </a>
        <ArrowLink href="/publicaciones" tone="line">
          Leer publicaciones
        </ArrowLink>
      </PageHero>

      {/* ——— El informe que viene ——— */}
      <section className="grid border-b border-rule lg:grid-cols-[minmax(0,0.42fr)_minmax(0,1fr)]">
        <div className="grid place-items-center overflow-hidden border-b border-rule bg-[#e4e2dd] p-[clamp(1.25rem,3vw,2.5rem)] lg:border-r lg:border-b-0">
          <DraftCover />
        </div>
        <div className={cn("flex flex-col py-[clamp(1.5rem,4vh,3rem)]", GUTTER)}>
          <Label className="text-graphite">(01) Qué tendrá</Label>
          <h2 className={cn(H2, "mt-5 max-w-[18ch]")}>Un informe para leer entero, o solo lo esencial</h2>
          <p className="mt-4 max-w-[60ch] text-base leading-relaxed text-graphite">
            Cada informe tendrá su propia página. Quien tenga prisa podrá quedarse con el resumen; quien quiera más, descargar el documento completo.
          </p>
          <ol className="mt-8 border-t border-rule">
            {reportParts.map((part, index) => (
              <li key={part.title} className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-4 border-b border-rule py-4 sm:grid-cols-[2.5rem_minmax(0,14rem)_minmax(0,1fr)]">
                <Label className="pt-1 text-graphite">{String(index + 1).padStart(2, "0")}</Label>
                <span className="text-[1.15rem] leading-tight tracking-[-0.01em] uppercase">{part.title}</span>
                <span className="col-start-2 mt-1 text-[0.95rem] leading-relaxed text-graphite sm:col-start-3 sm:mt-0">{part.body}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ——— Líneas ——— */}
      <Section eyebrow="(02) Líneas" title="Las preguntas en las que trabajamos" lead="El primer informe y los que vengan después saldrán de estas cuatro líneas del observatorio.">
        <CellGrid cols={4}>
          {researchLines.map((line, index) => (
            <article key={line.id} className={cn(CELL, "flex min-h-[15rem] flex-col p-[clamp(1.25rem,2.2vw,2.25rem)]")}>
              <div className="flex items-center justify-between">
                <Index n={index + 1} />
                <span className={cn("size-3", ACCENTS[index % ACCENTS.length], index % 2 === 0 ? "rounded-full" : "")} aria-hidden="true" />
              </div>
              <h3 className="mt-auto pt-10 text-[1.5rem] leading-[1.02] font-normal tracking-[-0.02em] uppercase">{line.label}</h3>
              <p className="mt-3 text-[0.95rem] leading-relaxed text-graphite">{line.description}</p>
            </article>
          ))}
        </CellGrid>
      </Section>

      {/* ——— Cierre ——— */}
      <section className={cn("flex flex-col gap-6 bg-ink py-[clamp(1.5rem,5vh,3rem)] text-paper lg:flex-row lg:items-center lg:justify-between", GUTTER)}>
        <div>
          <Label className="text-paper/60">Primer informe</Label>
          <p className="mt-3 max-w-[24ch] text-[clamp(1.5rem,2.4vw,2.4rem)] leading-[0.95] tracking-[-0.02em] uppercase">Te avisamos en cuanto se publique</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <a href={SUBSTACK_URL} target="_blank" rel="noopener" className={arrowButtonClass("paper")}>
            Suscríbete
            <Arrow className="transition-transform duration-200 group-hover:translate-x-1" />
          </a>
          <ArrowLink href={CONTACT_MAILTO} tone="paper" className="border-paper/40 bg-transparent text-paper hover:bg-paper hover:text-ink">
            Escríbenos
          </ArrowLink>
        </div>
      </section>
    </div>
  );
}

/** Portada en blanco del primer informe: el texto aún se está escribiendo. */
function DraftCover() {
  const lines = ["w-[88%]", "w-[72%]", "w-[80%]", "w-[54%]"];
  return (
    <div className="flex aspect-[3/4] w-full max-w-[20rem] flex-col bg-paper p-5 shadow-[0_26px_60px_-28px_rgb(0_0_0/0.45)]">
      <div className="flex items-center justify-between">
        <Label className="text-graphite">Informe 01</Label>
        <span className="inline-flex items-center gap-1.5 border border-rule px-2 py-1">
          <span className="size-1.5 animate-pulse rounded-full bg-leaf" aria-hidden="true" />
          <Label className="text-ink">En preparación</Label>
        </span>
      </div>
      <div className="mt-auto space-y-2.5" aria-hidden="true">
        {lines.map((width, index) => (
          <span key={width} className={cn("block h-[clamp(0.9rem,1.4vw,1.25rem)] animate-pulse bg-graphite/15", width)} style={{ animationDelay: `${index * 180}ms` }} />
        ))}
      </div>
      <div className="mt-5 space-y-1.5" aria-hidden="true">
        <span className="block h-2 w-[64%] bg-graphite/10" />
        <span className="block h-2 w-[48%] bg-graphite/10" />
      </div>
      <div className="mt-5 flex items-center gap-2 border-t border-rule pt-3">
        <span className="size-2.5 shrink-0 rounded-full bg-vermilion" aria-hidden="true" />
        <Label className="truncate text-ink">{SITE_TITLE}</Label>
      </div>
    </div>
  );
}
