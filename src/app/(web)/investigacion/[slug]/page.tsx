import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { articlesForReport, lineById, publishedReports, reportBySlug, reportCitation } from "@/config/library";
import { PRODUCT_NAME, SHOW_RESEARCH, SITE_TITLE, SITE_URL } from "@/config/product";
import { formatCalendarDate } from "@/lib/format-date";
import { ArrowLink, CellGrid, GUTTER, Label, NumberedCell, Section, arrowButtonClass, Arrow } from "@/components/web/ui";
import { PdfButton } from "@/components/web/library/download";
import { JsonLd } from "@/components/web/library/json-ld";
import { ORGANIZATION_ID, personRef, websiteId } from "@/lib/structured-data";
import { PublicationRows } from "@/components/web/library/publication-rows";
import { ReportCover } from "@/components/web/library/report-cover";
import { cn } from "@/lib/utils";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return publishedReports().map((report) => ({ slug: report.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const report = reportBySlug(slug);
  if (!report) return {};
  const url = `/investigacion/${report.slug}`;
  return {
    title: report.title,
    description: report.summary[0].slice(0, 158),
    authors: report.authors.map((person) => ({ name: person.name })),
    keywords: report.keywords,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      siteName: PRODUCT_NAME,
      locale: "es_ES",
      url,
      title: `${report.title}: ${report.subtitle}`,
      description: report.summary[0].slice(0, 158),
      publishedTime: report.date,
      images: [{ url: report.cover.src, alt: report.cover.alt }],
    },
    // Etiquetas que leen Google Académico y los gestores de referencias.
    other: {
      citation_title: report.title,
      citation_author: report.authors.map((person) => person.name),
      citation_publication_date: report.date.replaceAll("-", "/"),
      citation_pdf_url: `${SITE_URL}${report.pdf.href}`,
      citation_publisher: SITE_TITLE,
      ...(report.doi ? { citation_doi: report.doi } : {}),
    },
  };
}

export default async function ReportPage({ params }: Props) {
  const { slug } = await params;
  const report = reportBySlug(slug);
  if (!report || !SHOW_RESEARCH) notFound();

  const line = lineById(report.line);
  const related = articlesForReport(report.slug);
  const citation = reportCitation(report, SITE_TITLE);

  return (
    <article className="overflow-x-hidden">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Report",
          name: report.title,
          alternativeHeadline: report.subtitle,
          abstract: report.summary.join(" "),
          datePublished: report.date,
          author: report.authors.map((person) => personRef(person.name)),
          publisher: { "@id": ORGANIZATION_ID },
          isPartOf: { "@id": websiteId("es") },
          url: `${SITE_URL}/investigacion/${report.slug}`,
          image: `${SITE_URL}${report.cover.src}`,
          numberOfPages: report.pages,
          keywords: report.keywords.join(", "),
          inLanguage: "es-ES",
          encoding: { "@type": "MediaObject", encodingFormat: "application/pdf", contentUrl: `${SITE_URL}${report.pdf.href}` },
          ...(report.doi ? { identifier: { "@type": "PropertyValue", propertyID: "DOI", value: report.doi } } : {}),
        }}
      />

      {/* ——— Cabecera ——— */}
      <header className="grid border-b border-rule lg:grid-cols-[minmax(0,1fr)_minmax(0,0.62fr)]">
        <div className={cn("flex min-h-[min(72svh,46rem)] flex-col py-[clamp(1.5rem,5vh,3.5rem)]", GUTTER)}>
          <nav aria-label="Ruta" className="flex flex-wrap items-center gap-2">
            <Link href="/investigacion" className="text-graphite transition-colors hover:text-ink">
              <Label>Investigación</Label>
            </Link>
            <Label className="text-graphite">/</Label>
            <Label className="text-ink">Informe · {line?.label}</Label>
          </nav>
          <h1 className="mt-6 max-w-[16ch] text-[clamp(2.4rem,min(5.4vw,10vh),6.4rem)] leading-[0.9] font-normal tracking-[-0.025em] text-ink uppercase">
            {report.title}
          </h1>
          <p className="mt-5 max-w-[44ch] text-[clamp(1.1rem,1.4vw,1.35rem)] leading-snug text-graphite">{report.subtitle}</p>
          <div className="mt-auto flex flex-wrap gap-3 pt-10">
            <PdfButton href={report.pdf.href} size={report.pdf.size.replace("PDF · ", "")} />
            {report.doi ? (
              <a href={`https://doi.org/${report.doi}`} target="_blank" rel="noopener" className={arrowButtonClass("line")}>
                Ver en Zenodo
                <Arrow className="transition-transform duration-200 group-hover:translate-x-1" />
              </a>
            ) : null}
          </div>
        </div>
        <div className="relative min-h-[26rem] overflow-hidden border-t border-rule bg-ink lg:border-t-0 lg:border-l">
          <img src={report.cover.src} alt={report.cover.alt} className="absolute inset-0 h-full w-full object-cover opacity-60 grayscale" />
          <ReportCover report={report} centered />
        </div>
      </header>

      <dl className="grid grid-cols-2 border-b border-rule lg:grid-cols-4">
        {[
          { term: "Publicado", value: <time dateTime={report.date}>{formatCalendarDate(report.date)}</time> },
          { term: "Autoría", value: report.authors.map((person) => person.name).join(", ") },
          { term: "Extensión", value: `${report.pages} páginas · ${report.pdf.size}` },
          { term: "DOI", value: report.doi ?? "Pendiente" },
        ].map((item, index) => (
          <div
            key={item.term}
            className={cn("border-rule py-4", GUTTER, index % 2 === 0 && "border-r", index < 2 && "border-b lg:border-b-0", index > 0 && index < 3 && "lg:border-r")}
          >
            <dt>
              <Label className="text-graphite">{item.term}</Label>
            </dt>
            <dd className="mt-2 text-[0.95rem] leading-snug break-words">{item.value}</dd>
          </div>
        ))}
      </dl>

      {/* ——— Resumen ——— */}
      <section className="grid border-b border-rule lg:grid-cols-[minmax(0,0.42fr)_minmax(0,1fr)]">
        <div className={cn("border-b border-rule py-[clamp(1.5rem,4vh,3rem)] lg:border-r lg:border-b-0", GUTTER)}>
          <Label className="text-graphite">01 · Resumen ejecutivo</Label>
        </div>
        <div className={cn("py-[clamp(1.5rem,4vh,3rem)]", GUTTER)}>
          <div className="max-w-[66ch] space-y-5">
            {report.summary.map((paragraph, index) => (
              <p key={index} className={index === 0 ? "text-[clamp(1.2rem,1.6vw,1.5rem)] leading-snug text-ink" : "text-[1.0625rem] leading-[1.75] text-ink/85"}>
                {paragraph}
              </p>
            ))}
          </div>
        </div>
      </section>

      {/* ——— Hallazgos ——— */}
      <Section eyebrow="02 · Hallazgos clave" title="Lo que muestra el informe">
        <CellGrid cols={3}>
          {report.findings.map((item, index) => (
            <NumberedCell key={item.title} index={index} title={item.title} body={item.body} />
          ))}
        </CellGrid>
      </Section>

      {/* ——— Índice ——— */}
      <section className="grid border-b border-rule lg:grid-cols-[minmax(0,0.42fr)_minmax(0,1fr)]">
        <div className={cn("border-b border-rule py-[clamp(1.5rem,4vh,3rem)] lg:border-r lg:border-b-0", GUTTER)}>
          <Label className="text-graphite">03 · Índice</Label>
          <p className="mt-5 max-w-[30ch] text-sm leading-relaxed text-graphite">El documento completo está en el PDF. Los números son páginas del informe.</p>
          <PdfButton href={report.pdf.href} tone="line" className="mt-6" />
        </div>
        <ol className={cn("py-[clamp(1.5rem,4vh,3rem)]", GUTTER)}>
          {report.contents.map((item, index) => (
            <li key={item.title} className="flex items-baseline gap-4 border-b border-rule/25 py-3 first:pt-0 last:border-b-0">
              <Label className="w-6 shrink-0 text-graphite">{String(index + 1).padStart(2, "0")}</Label>
              <span className="text-[1.05rem] leading-snug">{item.title}</span>
              <span className="mx-1 flex-1 translate-y-[-0.25em] border-b border-dotted border-graphite/50" aria-hidden="true" />
              <span className="text-sm tabular-nums text-graphite">p. {item.page}</span>
            </li>
          ))}
        </ol>
      </section>

      {/* ——— Método y cita ——— */}
      <section className="grid border-b border-rule lg:grid-cols-2">
        <div className={cn("border-b border-rule py-[clamp(1.5rem,4vh,3rem)] lg:border-r lg:border-b-0", GUTTER)}>
          <Label className="text-graphite">04 · Metodología</Label>
          <p className="mt-5 max-w-[60ch] text-[1.0625rem] leading-[1.75] text-ink/85">{report.method}</p>
        </div>
        <div className={cn("py-[clamp(1.5rem,4vh,3rem)]", GUTTER)}>
          <Label className="text-graphite">05 · Cómo citar</Label>
          <p className="mt-5 max-w-[60ch] border-l-[3px] border-ochre bg-white/60 p-4 text-[0.95rem] leading-relaxed select-all">{citation}</p>
          {report.keywords.length > 0 ? (
            <ul className="mt-6 flex flex-wrap gap-2">
              {report.keywords.map((keyword) => (
                <li key={keyword} className="border border-rule px-3 py-2">
                  <Label>{keyword}</Label>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </section>

      {/* ——— Publicaciones relacionadas ——— */}
      {related.length > 0 ? (
        <section className={cn("border-b border-rule py-[clamp(1.5rem,5vh,3.5rem)]", GUTTER)}>
          <Label className="text-graphite">06 · Para leer sin el PDF</Label>
          <h2 className="mt-4 text-[clamp(1.9rem,min(3.6vw,6.5vh),3.9rem)] leading-[0.92] font-normal tracking-[-0.02em] uppercase">
            Publicaciones sobre este informe
          </h2>
          <PublicationRows items={related} className="mt-8" />
        </section>
      ) : null}

      {/* ——— Cierre ——— */}
      <section className={cn("flex flex-col gap-6 bg-ink py-[clamp(1.5rem,5vh,3rem)] text-paper lg:flex-row lg:items-center lg:justify-between", GUTTER)}>
        <div>
          <Label className="text-paper/60">Informe completo</Label>
          <p className="mt-3 max-w-[30ch] text-[clamp(1.5rem,2.4vw,2.4rem)] leading-[0.95] tracking-[-0.02em] uppercase">{report.title}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <PdfButton href={report.pdf.href} size={report.pdf.size.replace("PDF · ", "")} tone="paper" />
          <ArrowLink href="/investigacion" tone="paper" className="border-paper/40 bg-transparent text-paper hover:bg-paper hover:text-ink">
            Todos los informes
          </ArrowLink>
        </div>
      </section>
    </article>
  );
}
