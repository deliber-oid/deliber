import type { MetadataRoute } from "next";
import { articleTranslation, sortedArticles, sortedReports } from "@/config/library";
import { SHOW_RESEARCH } from "@/config/product";
import { articlePath, LANGS, ROUTES, type Lang, type RouteKey } from "@/i18n/locales";
import { absoluteUrl } from "@/lib/structured-data";

type Frequency = "weekly" | "monthly" | "yearly";

/** hreflang de una página con versión en los dos idiomas. */
const languages = (paths: Record<Lang, string>) => ({
  languages: { es: absoluteUrl(paths.es), en: absoluteUrl(paths.en), "x-default": absoluteUrl(paths.es) },
});

/**
 * Mapa del sitio, con cada página en los dos idiomas enlazada por hreflang.
 * El índice de Publicaciones pagina en el navegador, así que los textos
 * de la página 2 en adelante solo los descubren los buscadores por aquí.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const latest = { es: sortedArticles("es")[0]?.date, en: sortedArticles("en")[0]?.date };
  const reports = SHOW_RESEARCH ? sortedReports() : [];

  const pages: [RouteKey, number, Frequency, boolean][] = [
    ["home", 1, "weekly", true],
    ["publications", 0.9, "weekly", true],
    ["about", 0.8, "monthly", false],
    ["software", 0.8, "monthly", false],
    ["legalNotice", 0.2, "yearly", false],
    ["privacy", 0.2, "yearly", false],
    ["cookies", 0.2, "yearly", false],
  ];

  return [
    ...pages.flatMap(([key, priority, changeFrequency, dated]) =>
      LANGS.map((lang) => ({
        url: absoluteUrl(ROUTES[key][lang]),
        lastModified: dated ? latest[lang] : undefined,
        changeFrequency,
        priority,
        alternates: languages(ROUTES[key]),
      })),
    ),
    ...(SHOW_RESEARCH
      ? [{ url: absoluteUrl("/investigacion"), lastModified: reports[0]?.date, changeFrequency: "monthly" as const, priority: 0.9 }]
      : []),
    ...LANGS.flatMap((lang) =>
      sortedArticles(lang).map((item) => {
        const other = articleTranslation(item, lang === "es" ? "en" : "es");
        const paths = other ? ({ [lang]: articlePath(lang, item.slug), [other.lang]: articlePath(other.lang, other.slug) } as Record<Lang, string>) : null;
        return {
          url: absoluteUrl(articlePath(lang, item.slug)),
          lastModified: item.updated ?? item.date,
          changeFrequency: "yearly" as const,
          priority: 0.7,
          images: [absoluteUrl(item.cover.src)],
          ...(paths ? { alternates: languages(paths) } : {}),
        };
      }),
    ),
    ...reports.map((item) => ({
      url: absoluteUrl(`/investigacion/${item.slug}`),
      lastModified: item.date,
      changeFrequency: "yearly" as const,
      priority: 0.8,
      images: [absoluteUrl(item.cover.src)],
    })),
  ];
}
