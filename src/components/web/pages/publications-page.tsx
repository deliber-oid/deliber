import { SUBSTACK_URL, articleSearchText, sortedArticles } from "@/config/library";
import { SHOW_RESEARCH } from "@/config/product";
import { articlePath, path, ROUTES, type Lang } from "@/i18n/locales";
import { pageMetadata, SITE } from "@/i18n/site";
import { absoluteUrl, breadcrumbs, ORGANIZATION_ID, websiteId } from "@/lib/structured-data";
import { Arrow, ArrowLink, PageHero, arrowButtonClass } from "@/components/web/ui";
import { PublicationIndex } from "@/components/web/library/publication-index";
import { JsonLd } from "@/components/web/library/json-ld";
import { SplitTitle } from "@/components/web/library/fit-text";

const TEXT = {
  es: {
    name: "Publicaciones",
    /** Título para buscadores: el nombre de la sección más el tema. */
    seoTitle: "Publicaciones sobre democracia y participación",
    description:
      "Artículos, ensayos y notas sobre innovación y democracia basadas en datos, ordenados por tema. Suscríbete para recibir cada publicación en tu email.",
    title: ["Innovación y democracia", "basadas en datos"],
    subtitle: "¿Quieres recibir nuestras publicaciones en tu email? Suscríbete para no perderte ninguna.",
    subscribe: "Suscríbete",
    reports: "Ver informes",
  },
  en: {
    name: "Publications",
    seoTitle: "Publications on democracy and participation",
    description:
      "Data-driven articles, essays and notes on innovation and democracy, ordered by topic. Subscribe to get every publication in your inbox.",
    title: ["Data-driven innovation", "and democracy"],
    subtitle: "Would you like to receive our publications by email? Subscribe so you never miss one.",
    subscribe: "Subscribe",
    reports: "See reports",
  },
};

export const publicationsMetadata = (lang: Lang) =>
  pageMetadata({ lang, title: TEXT[lang].seoTitle, description: TEXT[lang].description, paths: ROUTES.publications });

export function PublicationsPage({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const url = absoluteUrl(path(lang, "publications"));
  const articles = sortedArticles(lang);
  // Al índice solo le llega lo que pinta cada fila y el texto en el que se busca.
  const items = articles.map((article) => ({
    slug: article.slug,
    title: article.title,
    date: article.date,
    line: article.line,
    cover: article.cover,
    search: articleSearchText(article),
  }));
  return (
    // Con pocos artículos, en pantallas altas la lista crece hasta el pie en vez de dejar un hueco suelto.
    <div className="flex flex-1 flex-col overflow-x-hidden">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "CollectionPage",
              "@id": `${url}#page`,
              name: t.name,
              description: t.description,
              url,
              inLanguage: SITE[lang].inLanguage,
              isPartOf: { "@id": websiteId(lang) },
              publisher: { "@id": ORGANIZATION_ID },
              mainEntity: {
                "@type": "ItemList",
                numberOfItems: articles.length,
                itemListElement: articles.map((article, index) => ({
                  "@type": "ListItem",
                  position: index + 1,
                  url: absoluteUrl(articlePath(lang, article.slug)),
                  name: article.title,
                })),
              },
            },
            breadcrumbs([[t.name, path(lang, "publications")]], lang),
          ],
        }}
      />

      <PageHero
        eyebrow={t.name}
        title={<SplitTitle lines={t.title} />}
        titleClassName="max-w-none leading-[0.9]"
        subtitle={t.subtitle}
        motif="sample"
      >
        <a href={SUBSTACK_URL} target="_blank" rel="noopener" className={arrowButtonClass("ink")}>
          {t.subscribe}
          <Arrow className="transition-transform duration-200 group-hover:translate-x-1" />
        </a>
        {/* Investigación solo existe en español. */}
        {SHOW_RESEARCH && lang === "es" ? (
          <ArrowLink href="/investigacion" tone="line">
            {t.reports}
          </ArrowLink>
        ) : null}
      </PageHero>

      <PublicationIndex items={items} lang={lang} />
    </div>
  );
}
