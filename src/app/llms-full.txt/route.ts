import { sortedArticles } from "@/config/library";
import { PRODUCT_NAME, SITE_DESCRIPTION, SITE_TITLE } from "@/config/product";
import { CONTACT_EMAIL, faq } from "@/config/web-content";
import { ABOUT_TEXT } from "@/components/web/pages/about-page";
import { SOFTWARE_TEXT } from "@/components/web/pages/software-page";
import { path, type Lang } from "@/i18n/locales";
import { SITE } from "@/i18n/site";
import { articleMarkdown } from "@/lib/article-markdown";
import { absoluteUrl } from "@/lib/structured-data";

export const dynamic = "force-static";

/** «¿Qué hacemos?», Deliber y las preguntas frecuentes en Markdown, con los mismos textos que la web. */
function sitePages(lang: Lang): string {
  const about = ABOUT_TEXT[lang];
  const software = SOFTWARE_TEXT[lang];
  const faqTitle = lang === "es" ? "Preguntas frecuentes" : "Frequently asked questions";
  return [
    `# ${about.name}\n\n- URL: ${absoluteUrl(path(lang, "about"))}\n\n${about.subtitle}`,
    `## ${about.areasTitle}\n\n${about.areas.map((area) => `- **${area.title}**: ${area.body}`).join("\n")}`,
    `## ${about.phasesTitle}\n\n${about.phasesLead}\n\n${about.phases.map((phase, i) => `${i + 1}. **${phase.title}**: ${phase.body}`).join("\n")}`,
    `## ${about.teamTitle}\n\n${about.bio}\n\n${CONTACT_EMAIL}`,
    `## ${faqTitle}\n\n${faq[lang].map((item) => `### ${item.q}\n\n${item.a}`).join("\n\n")}`,
    `# ${software.title}\n\n- URL: ${absoluteUrl(path(lang, "software"))}\n\n${software.heroSubtitle}\n\n${software.whatLead}\n\n${software.whatBody.join("\n\n")}`,
    `## ${software.cardsLabel}\n\n${software.facts.map((fact) => `- ${fact.text}`).join("\n")}`,
    `## ${software.citizens.title}\n\n${software.citizens.body}`,
    `## ${software.organisers.title}\n\n${software.organisers.body}`,
    `## ${software.reportTitle}\n\n${software.reportBody}\n\n${software.reportItems.map((item) => `- ${item}`).join("\n")}`,
  ].join("\n\n");
}

/** Contenido completo de la web en Markdown (español e inglés), para que los asistentes de IA citen con exactitud. */
export function GET() {
  const text = [
    `# ${PRODUCT_NAME} · ${SITE_TITLE}\n\n> ${SITE_DESCRIPTION}`,
    sitePages("es"),
    ...sortedArticles("es").map(articleMarkdown),
    `# ${SITE.en.homeTitle}: English version\n\n> ${SITE.en.description}`,
    sitePages("en"),
    ...sortedArticles("en").map(articleMarkdown),
  ].join("\n\n---\n\n");

  return new Response(`${text}\n`, {
    // Para asistentes de IA, no para el buscador: Google ya indexa las páginas originales.
    headers: { "Content-Type": "text/plain; charset=utf-8", "X-Robots-Tag": "noindex" },
  });
}
