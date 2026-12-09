import { type Article, type Block, lineLabel, reportBySlug } from "@/config/library";
import { articlePath } from "@/i18n/locales";
import { SHOW_RESEARCH } from "@/config/product";
import { absoluteUrl } from "@/lib/structured-data";

const TEXT = {
  es: { report: "Informe relacionado", source: "fuente", references: "Referencias", authors: "Autoría", published: "Publicado", updated: "Actualizado", topic: "Tema", tags: "Etiquetas" },
  en: { report: "Related report", source: "source", references: "References", authors: "Author", published: "Published", updated: "Updated", topic: "Topic", tags: "Tags" },
};

/** Una pieza del cuerpo en Markdown: tablas y gráficos se pasan a texto para que se puedan citar. */
function blockMarkdown(block: Block, t: (typeof TEXT)["es"]): string {
  switch (block.type) {
    case "p":
      return block.text;
    case "h2":
      return `## ${block.text}`;
    case "h3":
      return `### ${block.text}`;
    case "quote":
      return `> ${block.text}${block.cite ? `\n>\n> — ${block.cite}` : ""}`;
    case "list":
      return block.items.map((item, index) => `${block.ordered ? `${index + 1}.` : "-"} ${item}`).join("\n");
    case "figure":
      return `![${block.alt}](${absoluteUrl(block.src)})\n\n_${block.caption}_`;
    case "table":
      return [
        `**${block.caption}**`,
        "",
        `| ${block.head.join(" | ")} |`,
        `| ${block.head.map(() => "---").join(" | ")} |`,
        ...block.rows.map((row) => `| ${row.join(" | ")} |`),
      ].join("\n");
    case "report": {
      const report = SHOW_RESEARCH ? reportBySlug(block.slug) : undefined;
      return report ? `${t.report}: [${report.title}](${absoluteUrl(`/investigacion/${report.slug}`)})` : "";
    }
    case "stats":
      return [
        block.title ? `**${block.title}**` : "",
        ...block.items.map((item) => `- **${item.value}**: ${item.label} (${t.source}: ${item.source})`),
      ]
        .filter(Boolean)
        .join("\n");
    case "flow":
      return [
        block.title ? `**${block.title}**` : "",
        block.steps.map((step, index) => `${index + 1}. **${step.title}**: ${step.body}`).join("\n"),
        `_${block.caption}_`,
      ]
        .filter(Boolean)
        .join("\n\n");
    case "cards":
      return [
        block.title ? `**${block.title}**` : "",
        block.items.map((item) => `- **${item.kicker} · ${item.title}**: ${item.body}`).join("\n"),
        block.caption ? `_${block.caption}_` : "",
      ]
        .filter(Boolean)
        .join("\n\n");
    case "bars":
      return [
        block.title ? `**${block.title}**` : "",
        ...block.panels.map(
          (panel) =>
            `${panel.title}:\n${panel.rows.map((row) => `- ${row.label}: ${row.display}${row.note ? ` (${row.note})` : ""}`).join("\n")}`,
        ),
        `_${block.caption}_`,
      ]
        .filter(Boolean)
        .join("\n\n");
    case "references":
      return [`## ${t.references}`, ...block.items.map((item) => `- ${item.text}${item.href ? ` ${item.href}` : ""}`)].join("\n");
  }
}

/** Artículo completo en Markdown, con su ficha (autoría, fecha, tema y URL canónica). */
export function articleMarkdown(article: Article): string {
  const t = TEXT[article.lang];
  const url = absoluteUrl(articlePath(article.lang, article.slug));
  const meta = [
    `- URL: ${url}`,
    `- ${t.authors}: ${article.authors.map((person) => person.name).join(", ")}`,
    `- ${t.published}: ${article.date}${article.updated ? ` · ${t.updated}: ${article.updated}` : ""}`,
    `- ${t.topic}: ${lineLabel(article.line, article.lang) ?? article.line}`,
    `- ${t.tags}: ${article.tags.join(", ")}`,
  ].join("\n");
  const body = article.body.map((block) => blockMarkdown(block, t)).filter(Boolean).join("\n\n");
  return `# ${article.title}\n\n> ${article.dek}\n\n${meta}\n\n${body}`;
}
