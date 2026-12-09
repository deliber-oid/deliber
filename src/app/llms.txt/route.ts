import { lineLabel, sortedArticles } from "@/config/library";
import { FOUNDER, LINKEDIN_URL, PRODUCT_NAME, SITE_DESCRIPTION, SITE_TITLE, SUBSTACK_URL } from "@/config/product";
import { CONTACT_EMAIL, faq } from "@/config/web-content";
import { articlePath, path, type Lang } from "@/i18n/locales";
import { SITE } from "@/i18n/site";
import { absoluteUrl } from "@/lib/structured-data";

export const dynamic = "force-static";

const list = (lang: Lang) =>
  sortedArticles(lang)
    .map(
      (article) =>
        `- [${article.title}](${absoluteUrl(articlePath(lang, article.slug))}): ${article.dek} (${lineLabel(article.line, lang)}, ${article.date})`,
    )
    .join("\n");

/**
 * llms.txt (https://llmstxt.org): resumen del sitio en Markdown para asistentes de IA.
 * Les dice qué somos, qué páginas importan (en los dos idiomas) y dónde está el texto completo para citarlo bien.
 */
export function GET() {
  const text = `# ${PRODUCT_NAME} · ${SITE_TITLE}

> ${SITE_DESCRIPTION}

${PRODUCT_NAME} es un observatorio independiente y sin ánimo de lucro. Analiza con datos públicos la calidad de los procesos participativos en las instituciones españolas, los compara con las prácticas democráticas europeas y desarrolla ${PRODUCT_NAME}, una aplicación web de deliberación ciudadana. Lo dirige ${FOUNDER.name} (${FOUNDER.role.toLowerCase()}). Contacto: ${CONTACT_EMAIL}.

## Páginas principales

- [Inicio](${absoluteUrl(path("es", "home"))}): portada del observatorio.
- [¿Qué hacemos?](${absoluteUrl(path("es", "about"))}): áreas de trabajo, método, equipo y preguntas frecuentes.
- [Deliber, la aplicación](${absoluteUrl(path("es", "software"))}): herramienta web para deliberar con la ciudadanía antes de decidir; en desarrollo.
- [Publicaciones](${absoluteUrl(path("es", "publications"))}): artículos, ensayos y notas basados en datos.

## Publicaciones

${list("es")}

Texto completo de la web y de todas las publicaciones: ${absoluteUrl("/llms-full.txt")}

## Preguntas frecuentes

${faq.es.map((item) => `### ${item.q}\n\n${item.a}`).join("\n\n")}

## English version

${SITE.en.description}

- [Home](${absoluteUrl(path("en", "home"))})
- [What we do](${absoluteUrl(path("en", "about"))}): areas of work, method, team and FAQ.
- [Deliber, the app](${absoluteUrl(path("en", "software"))}): web tool for deliberating with citizens before deciding; in development.
- [Publications](${absoluteUrl(path("en", "publications"))})

${list("en")}

### Frequently asked questions

${faq.en.map((item) => `#### ${item.q}\n\n${item.a}`).join("\n\n")}

## Otros canales

- [LinkedIn](${LINKEDIN_URL})
- [Substack](${SUBSTACK_URL})
- [RSS (español)](${absoluteUrl("/feed.xml")})
- [RSS (English)](${absoluteUrl("/en/feed.xml")})
`;

  // Para asistentes de IA, no para el buscador: Google ya indexa las páginas originales.
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8", "X-Robots-Tag": "noindex" } });
}
