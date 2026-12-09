import { sortedArticles } from "@/config/library";
import { PRODUCT_NAME } from "@/config/product";
import { CONTACT_EMAIL } from "@/config/web-content";
import { articlePath, path, type Lang } from "@/i18n/locales";
import { SITE } from "@/i18n/site";
import { absoluteUrl } from "@/lib/structured-data";

const escape = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Fecha AAAA-MM-DD en el formato RFC 822 que pide RSS. */
const rfc822 = (iso: string) => new Date(`${iso}T08:00:00Z`).toUTCString();

const CHANNEL = {
  es: { title: "Publicaciones", description: (site: string) => `Artículos, ensayos y notas del ${site}.`, feed: "/feed.xml" },
  en: { title: "Publications", description: (site: string) => `Articles, essays and notes from the ${site}.`, feed: "/en/feed.xml" },
};

/** Canal RSS de Publicaciones en un idioma: lectores de feeds, agregadores y asistentes de IA. */
export function feedResponse(lang: Lang): Response {
  const channel = CHANNEL[lang];
  const articles = sortedArticles(lang);
  const items = articles
    .map((article) => {
      const url = absoluteUrl(articlePath(lang, article.slug));
      return `    <item>
      <title>${escape(article.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <description>${escape(article.dek)}</description>
      <pubDate>${rfc822(article.date)}</pubDate>
      <dc:creator>${escape(article.authors.map((person) => person.name).join(", "))}</dc:creator>
${article.tags.map((tag) => `      <category>${escape(tag)}</category>`).join("\n")}
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>${escape(`${channel.title} · ${PRODUCT_NAME}`)}</title>
    <link>${absoluteUrl(path(lang, "publications"))}</link>
    <atom:link href="${absoluteUrl(channel.feed)}" rel="self" type="application/rss+xml" />
    <description>${escape(channel.description(SITE[lang].title))}</description>
    <language>${SITE[lang].inLanguage}</language>
    <managingEditor>${CONTACT_EMAIL} (${escape(PRODUCT_NAME)})</managingEditor>
${articles[0] ? `    <lastBuildDate>${rfc822(articles[0].updated ?? articles[0].date)}</lastBuildDate>\n` : ""}${items}
  </channel>
</rss>
`;

  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
