import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  SUBSTACK_URL,
  articleBySlug,
  articleTranslation,
  articleWordCount,
  lineLabel,
  readingMinutes,
  relatedArticles,
  reportBySlug,
} from "@/config/library";
import { FOUNDER, PRODUCT_NAME, SHOW_RESEARCH } from "@/config/product";
import { articlePath, path, type Lang } from "@/i18n/locales";
import { SITE } from "@/i18n/site";
import { absoluteUrl, breadcrumbs, ORGANIZATION_ID, personRef, websiteId } from "@/lib/structured-data";
import { formatCalendarDate } from "@/lib/format-date";
import { Arrow, ArrowLink, GUTTER, Label } from "@/components/web/ui";
import { ArticleBody } from "@/components/web/library/article-body";
import { PdfButton } from "@/components/web/library/download";
import { JsonLd } from "@/components/web/library/json-ld";
import { PublicationRows } from "@/components/web/library/publication-rows";
import { ShareLinks } from "@/components/web/library/share-links";
import { cn } from "@/lib/utils";

const TEXT = {
  es: {
    publications: "Publicaciones",
    breadcrumb: "Ruta",
    authors: "Autoría",
    published: "Publicado",
    reading: "Lectura",
    topics: "Temas",
    fromReport: "Sale del informe",
    pages: "páginas",
    share: "Compartir",
    email: "Email",
    newsletter: "Recibe todas las publicaciones",
    newsletterBody: "Suscríbete sin coste y no te pierdas nada.",
    readOnSubstack: "Leer en Substack",
    subscribe: "Suscribirme",
    aboutAuthors: "Sobre la autoría",
    authorProfiles: (name: string) => `${name} en redes sociales`,
    originally: (site: string) => `Publicado originalmente en el ${site} el`,
    updated: "Actualizado el",
    keepReading: "Seguir leyendo",
    more: "Más publicaciones",
    all: "Ver todas",
    download: "Descargar PDF",
  },
  en: {
    publications: "Publications",
    breadcrumb: "Breadcrumb",
    authors: "Author",
    published: "Published",
    reading: "Reading time",
    topics: "Topics",
    fromReport: "Based on the report",
    pages: "pages",
    share: "Share",
    email: "Email",
    newsletter: "Get every publication",
    newsletterBody: "Subscribe for free and never miss a thing.",
    readOnSubstack: "Read on Substack",
    subscribe: "Subscribe",
    aboutAuthors: "About the author",
    authorProfiles: (name: string) => `${name} on social media`,
    originally: (site: string) => `Originally published by the ${site} on`,
    updated: "Updated on",
    keepReading: "Keep reading",
    more: "More publications",
    all: "See all",
    download: "Download PDF",
  },
};

/** Direcciones de un artículo en cada idioma (para hreflang). */
function articlePaths(lang: Lang, slug: string): Partial<Record<Lang, string>> {
  const article = articleBySlug(slug, lang);
  const other = article ? articleTranslation(article, lang === "es" ? "en" : "es") : undefined;
  return { [lang]: articlePath(lang, slug), ...(other ? { [other.lang]: articlePath(other.lang, other.slug) } : {}) };
}

export function articleMetadata(lang: Lang, slug: string): Metadata {
  const article = articleBySlug(slug, lang);
  if (!article) return {};
  const url = articlePath(lang, article.slug);
  const paths = articlePaths(lang, slug);
  const languages = paths.es && paths.en ? { es: paths.es, en: paths.en, "x-default": paths.es } : undefined;
  return {
    title: article.title,
    description: article.dek,
    authors: article.authors.map((person) => ({ name: person.name })),
    keywords: article.tags,
    // La web es la fuente original: Substack debe apuntar aquí con su URL canónica.
    alternates: { canonical: url, ...(languages ? { languages } : {}) },
    openGraph: {
      type: "article",
      siteName: PRODUCT_NAME,
      locale: SITE[lang].locale,
      url,
      title: article.title,
      description: article.dek,
      publishedTime: article.date,
      modifiedTime: article.updated ?? article.date,
      authors: article.authors.map((person) => person.name),
      tags: article.tags,
      images: [{ url: article.cover.src, alt: article.cover.alt, width: article.cover.width, height: article.cover.height }],
    },
    twitter: { card: "summary_large_image", title: article.title, description: article.dek, images: [article.cover.src] },
  };
}

export function ArticlePage({ lang, slug }: { lang: Lang; slug: string }) {
  const article = articleBySlug(slug, lang);
  if (!article) notFound();

  const t = TEXT[lang];
  const theme = lineLabel(article.line, lang);
  const minutes = readingMinutes(article);
  // Investigación solo existe en español.
  const report = article.report && lang === "es" ? reportBySlug(article.report) : undefined;
  const related = relatedArticles(article);
  const route = articlePath(lang, article.slug);
  const url = absoluteUrl(route);
  const translation = articleTranslation(article, lang === "es" ? "en" : "es");
  const references = article.body.flatMap((block) => (block.type === "references" ? block.items : []));
  return (
    <article className="overflow-x-hidden">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Article",
              "@id": `${url}#article`,
              headline: article.title,
              description: article.dek,
              image: {
                "@type": "ImageObject",
                url: absoluteUrl(article.cover.src),
                width: article.cover.width,
                height: article.cover.height,
                caption: article.cover.caption ?? article.cover.alt,
              },
              datePublished: article.date,
              dateModified: article.updated ?? article.date,
              author: article.authors.map((person) => personRef(person.name)),
              publisher: { "@id": ORGANIZATION_ID },
              isPartOf: { "@id": websiteId(lang) },
              mainEntityOfPage: url,
              url,
              inLanguage: SITE[lang].inLanguage,
              wordCount: articleWordCount(article),
              timeRequired: `PT${minutes}M`,
              keywords: article.tags.join(", "),
              // Las fuentes del texto: los asistentes de IA citan mejor cuando saben de dónde sale cada dato.
              citation: references.map((item) => ({
                "@type": "CreativeWork",
                name: item.text.replace(/_/g, ""),
                ...(item.href ? { url: item.href } : {}),
              })),
              about: article.tags.map((tag) => ({ "@type": "Thing", name: tag })),
              articleSection: theme,
              isAccessibleForFree: true,
              ...(translation
                ? {
                    [lang === "es" ? "workTranslation" : "translationOfWork"]: {
                      "@id": `${absoluteUrl(articlePath(translation.lang, translation.slug))}#article`,
                    },
                  }
                : {}),
              ...(report && SHOW_RESEARCH ? { isBasedOn: absoluteUrl(`/investigacion/${report.slug}`) } : {}),
            },
            breadcrumbs(
              [
                [t.publications, path(lang, "publications")],
                [article.title, route],
              ],
              lang,
            ),
          ],
        }}
      />

      {/* ——— Cabecera ——— */}
      <header className="border-b border-rule">
        <div className={cn("py-[clamp(1.5rem,5vh,3.5rem)]", GUTTER)}>
          <nav aria-label={t.breadcrumb} className="flex flex-wrap items-center gap-2">
            <Link href={path(lang, "publications")} className="text-graphite transition-colors hover:text-ink">
              <Label>{t.publications}</Label>
            </Link>
            <Label className="text-graphite">/</Label>
            <Label className="text-ink">{theme}</Label>
          </nav>
          <h1 className="mt-6 max-w-[22ch] text-[clamp(2.2rem,min(5vw,9vh),5.4rem)] [overflow-wrap:anywhere] max-sm:text-[clamp(1.75rem,7.6vw,2.2rem)] leading-[0.92] font-normal tracking-[-0.025em] text-ink uppercase">
            {article.title}
          </h1>
          <p className="mt-6 max-w-[56ch] text-[clamp(1.1rem,1.4vw,1.3rem)] leading-snug text-graphite">{article.dek}</p>
        </div>

        <dl className="grid grid-cols-2 border-t border-rule lg:grid-cols-4">
          {[
            { term: t.authors, value: article.authors.map((person) => person.name).join(", ") },
            { term: t.published, value: <time dateTime={article.date}>{formatCalendarDate(article.date, lang)}</time> },
            { term: t.reading, value: `${minutes} min` },
            { term: t.topics, value: article.tags.join(" · ") },
          ].map((item, index) => (
            <div
              key={item.term}
              className={cn("border-rule py-4", GUTTER, index % 2 === 0 && "border-r", index < 2 && "border-b lg:border-b-0", index === 1 && "lg:border-r", index === 2 && "lg:border-r")}
            >
              <dt>
                <Label className="text-graphite">{item.term}</Label>
              </dt>
              <dd className="mt-2 text-[0.95rem] leading-snug">{item.value}</dd>
            </div>
          ))}
        </dl>
      </header>

      {/* ——— Portada ——— */}
      <figure className="border-b border-rule">
        <div className="aspect-[16/9] max-h-[78svh] w-full overflow-hidden lg:aspect-[21/9]">
          <img
            src={article.cover.src}
            alt={article.cover.alt}
            width={article.cover.width}
            height={article.cover.height}
            className="h-full w-full object-cover"
            fetchPriority="high"
          />
        </div>
        {article.cover.caption ? (
          <figcaption className={cn("border-t border-rule py-3 text-sm text-graphite", GUTTER)}>{article.cover.caption}</figcaption>
        ) : null}
      </figure>

      {/* ——— Texto + columna lateral ——— */}
      <div className="grid grid-cols-1 border-b border-rule lg:grid-cols-[minmax(0,0.42fr)_minmax(0,1fr)]">
        <aside className="order-2 border-t border-rule lg:order-1 lg:border-t-0 lg:border-r">
          <div className="lg:sticky lg:top-6">
            {report ? (
              <div className={cn("border-b border-rule py-6", GUTTER)}>
                <Label className="text-graphite">{t.fromReport}</Label>
                <Link href={`/investigacion/${report.slug}`} className="group mt-4 block">
                  <span className="block text-[1.3rem] leading-[1] tracking-[-0.02em] uppercase group-hover:underline">{report.title}</span>
                  <span className="mt-2 block text-sm leading-relaxed text-graphite">
                    {lineLabel(report.line, lang)} · {report.pages} {t.pages}
                  </span>
                </Link>
                <PdfButton href={report.pdf.href} size={report.pdf.size.replace("PDF · ", "")} tone="line" className="mt-4">
                  {t.download}
                </PdfButton>
              </div>
            ) : null}

            <div className={cn("border-b border-rule py-6", GUTTER)}>
              <Label className="text-graphite">{t.share}</Label>
              <ShareLinks title={article.title} path={route} fallbackUrl={url} />
            </div>

            <div className={cn("bg-rose py-6", GUTTER)}>
              <Label>{t.email}</Label>
              <p className="mt-4 text-[1.3rem] leading-[1] tracking-[-0.02em] uppercase">{t.newsletter}</p>
              <p className="mt-2 text-sm leading-relaxed text-ink/75">{t.newsletterBody}</p>
              <a
                href={article.substackUrl ?? SUBSTACK_URL}
                target="_blank"
                rel="noopener"
                className="group mt-5 inline-flex h-11 items-center gap-4 border border-rule bg-ink px-4 font-label text-[11px] tracking-[0.14em] text-paper uppercase transition-colors hover:bg-paper hover:text-ink"
              >
                {article.substackUrl ? t.readOnSubstack : t.subscribe}
                <Arrow className="transition-transform group-hover:translate-x-1" />
              </a>
            </div>
          </div>
        </aside>

        <div className={cn("order-1 py-[clamp(2rem,6vh,4.5rem)] lg:order-2", GUTTER)}>
          <ArticleBody blocks={article.body} lang={lang} />

          <footer className="mt-16 max-w-[68ch] border-t-[1.5px] border-rule pt-6">
            <Label className="text-graphite">{t.aboutAuthors}</Label>
            <ul className="mt-4 space-y-3">
              {article.authors.map((person, index) => (
                <li key={`${person.name}-${index}`} className="flex flex-wrap items-center gap-x-4 gap-y-3">
                  {person.name === FOUNDER.name ? (
                    <img src={FOUNDER.image} alt="" width={96} height={96} loading="lazy" className="size-12 shrink-0 rounded-full object-cover" />
                  ) : (
                    <span className={cn("size-12 shrink-0", index % 2 === 0 ? "rounded-full bg-ochre" : "bg-leaf")} aria-hidden="true" />
                  )}
                  <span>
                    <span className="block text-[1.05rem] leading-tight">{person.name}</span>
                    {person.role ? <span className="mt-1 block text-sm text-graphite">{person.role}</span> : null}
                  </span>
                  {person.links?.length ? (
                    <ul aria-label={t.authorProfiles(person.name)} className="flex flex-wrap gap-2 max-sm:basis-full sm:ml-auto">
                      {person.links.map((link) => (
                        <li key={link.href}>
                          <a
                            href={link.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex border border-rule px-3 py-2 transition-colors hover:bg-ink hover:text-paper"
                          >
                            <Label>{link.label}</Label>
                          </a>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </li>
              ))}
            </ul>
            <p className="mt-8 text-sm leading-relaxed text-graphite">
              {t.originally(SITE[lang].title)} <time dateTime={article.date}>{formatCalendarDate(article.date, lang)}</time>.
              {article.updated ? (
                <>
                  {" "}
                  {t.updated} <time dateTime={article.updated}>{formatCalendarDate(article.updated, lang)}</time>.
                </>
              ) : null}
            </p>
          </footer>
        </div>
      </div>

      {/* ——— Seguir leyendo ——— */}
      {related.length > 0 ? (
        <section className={cn("border-b border-rule py-[clamp(1.5rem,5vh,3.5rem)]", GUTTER)}>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <Label className="text-graphite">{t.keepReading}</Label>
              <h2 className="mt-4 text-[clamp(1.9rem,min(3.6vw,6.5vh),3.9rem)] leading-[0.92] font-normal tracking-[-0.02em] uppercase">{t.more}</h2>
            </div>
            <ArrowLink href={path(lang, "publications")} tone="line">
              {t.all}
            </ArrowLink>
          </div>
          <PublicationRows items={related} lang={lang} className="mt-8" />
        </section>
      ) : null}
    </article>
  );
}
