import type { MetadataRoute } from "next";
import { articleTranslation, sortedArticles, sortedReports, type Article } from "@/config/library";
import { SHOW_RESEARCH } from "@/config/product";
import { articlePath, LANGS, OTHER, ROUTES, type Lang, type RouteKey } from "@/i18n/locales";
import { absoluteUrl } from "@/lib/structured-data";

/** hreflang de una página con versión en los dos idiomas. */
const languages = (paths: Record<Lang, string>) => ({
  languages: { es: absoluteUrl(paths.es), en: absoluteUrl(paths.en), "x-default": absoluteUrl(paths.es) },
});

/** Última fecha de cambio de un artículo: la revisión si la hay, si no la publicación. */
const changed = (item: Article) => item.updated ?? item.date;

/** Portada y figuras del cuerpo, sin repetir: Google Imágenes las indexa desde aquí. */
const articleImages = (item: Article) => [
  ...new Set([item.cover.src, ...item.body.flatMap((block) => (block.type === "figure" ? [block.src] : []))].map(absoluteUrl)),
];

/** Páginas cuyo contenido cambia al publicar: llevan la fecha del último artículo. */
const LISTS_ARTICLES: RouteKey[] = ["home", "publications"];

/**
 * Mapa del sitio, con cada página en los dos idiomas enlazada por hreflang.
 * El índice de Publicaciones pagina en el navegador, así que los textos
 * de la página 2 en adelante solo los descubren los buscadores por aquí.
 * Sin priority ni changefreq: Google los ignora. Solo lastmod cuando es una fecha real.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const latest = Object.fromEntries(
    LANGS.map((lang) => [lang, sortedArticles(lang).map(changed).sort().at(-1)]),
  ) as Record<Lang, string | undefined>;
  const reports = SHOW_RESEARCH ? sortedReports() : [];

  return [
    ...(Object.keys(ROUTES) as RouteKey[]).flatMap((key) =>
      LANGS.map((lang) => ({
        url: absoluteUrl(ROUTES[key][lang]),
        ...(LISTS_ARTICLES.includes(key) && latest[lang] ? { lastModified: latest[lang] } : {}),
        alternates: languages(ROUTES[key]),
      })),
    ),
    ...(SHOW_RESEARCH ? [{ url: absoluteUrl("/investigacion"), lastModified: reports[0]?.date }] : []),
    ...LANGS.flatMap((lang) =>
      sortedArticles(lang).map((item) => {
        const other = articleTranslation(item, OTHER[lang]);
        const paths = other && ({ [lang]: articlePath(lang, item.slug), [other.lang]: articlePath(other.lang, other.slug) } as Record<Lang, string>);
        return {
          url: absoluteUrl(articlePath(lang, item.slug)),
          lastModified: changed(item),
          images: articleImages(item),
          ...(paths ? { alternates: languages(paths) } : {}),
        };
      }),
    ),
    ...reports.map((item) => ({
      url: absoluteUrl(`/investigacion/${item.slug}`),
      lastModified: item.date,
      images: [absoluteUrl(item.cover.src)],
    })),
  ];
}
