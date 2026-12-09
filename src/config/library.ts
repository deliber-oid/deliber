/**
 * Biblioteca del observatorio.
 *
 * - Publicaciones: artículos, ensayos y notas de campo. Se publican aquí primero
 *   (URL canónica) y después se envían completos por Substack.
 * - Investigación: informes completos con su PDF descargable.
 *
 * Para publicar un texto nuevo basta con añadir un objeto a `articles` o a `reports`.
 * Cada artículo vive en su propio archivo dentro de `config/articles/`.
 * Los informes Lorem están marcados como `draft`: sirven de plantilla y no se publican.
 *
 * En el texto, `_así_` se pinta en cursiva.
 */

import { SUBSTACK_URL } from "@/config/product";
import { translatedSlug } from "@/config/article-slugs";
import { lineLabel, normalizeSearch, type ResearchLine } from "@/config/research-lines";
import { democraciaInfraconstitucional } from "@/config/articles/democracia-infraconstitucional";
import { infraConstitutionalDemocracy } from "@/config/articles/infra-constitutional-democracy";
import type { Lang } from "@/i18n/locales";

export { lineById, lineLabel, normalizeSearch, researchLines, type ResearchLine } from "@/config/research-lines";

/* ——— Tipos ——— */

/** Enlace a un perfil público del autor (Substack, LinkedIn, Bluesky…). */
export type ProfileLink = { label: string; href: string };

export type Person = { name: string; role?: string; links?: ProfileLink[] };

/** Imagen. `width` y `height` (píxeles reales del archivo) van a Open Graph y a los datos estructurados. */
export type Picture = { src: string; alt: string; caption?: string; width?: number; height?: number };

/** Piezas del cuerpo de un artículo. Las tablas se quedan en HTML en la web. */
export type Block =
  | { type: "p"; text: string }
  | { type: "h2"; id: string; text: string }
  | { type: "h3"; text: string }
  /** `pull`: frase destacada, a mayor tamaño y entre filetes. */
  | { type: "quote"; text: string; cite?: string; pull?: boolean }
  | { type: "list"; ordered?: boolean; items: string[] }
  | { type: "figure"; src: string; alt: string; caption: string }
  | { type: "table"; caption: string; head: string[]; rows: string[][] }
  | { type: "report"; slug: string }
  /** Cifras destacadas: uno a cuatro datos grandes con su fuente. */
  | { type: "stats"; title?: string; items: { value: string; label: string; source: string }[] }
  /** Secuencia causal: pasos encadenados con flechas; el último es el resultado. */
  | { type: "flow"; title?: string; steps: { title: string; body: string }[]; caption: string }
  /** Fichas: una retícula de piezas breves con su clave (artículo, número, tema). */
  | { type: "cards"; title?: string; items: { kicker: string; title: string; body: string }[]; caption?: string }
  /** Gráfico de barras horizontales, en uno o varios paneles con las mismas filas. */
  | { type: "bars"; title?: string; panels: BarPanel[]; legend?: { base: string; highlight: string }; caption: string }
  /** Bibliografía en formato APA. */
  | { type: "references"; items: { text: string; href?: string }[] };

export type BarPanel = {
  title: string;
  /** Valor que llena la barra entera; las barras parten siempre de cero. */
  max: number;
  rows: { label: string; value: number; display: string; note?: string; highlight?: boolean }[];
};

export type Article = {
  slug: string;
  /** Idioma del texto. La traducción se empareja en `config/article-slugs.ts`. */
  lang: Lang;
  /** Tema: una de las líneas del observatorio. Es el filtro del índice. */
  line: ResearchLine["id"];
  title: string;
  /** Entradilla: también es la meta description. Unos 150 caracteres. */
  dek: string;
  /** Fecha de publicación en la web (AAAA-MM-DD). Substack va siempre después. */
  date: string;
  updated?: string;
  authors: Person[];
  cover: Picture;
  tags: string[];
  /** Informe del que sale el artículo, si lo hay. */
  report?: string;
  /** Enlace a la copia en Substack, cuando ya se haya enviado. */
  substackUrl?: string;
  body: Block[];
};

export type Report = {
  slug: string;
  title: string;
  subtitle: string;
  /** Resumen ejecutivo: el primer párrafo es también la meta description. */
  summary: string[];
  line: ResearchLine["id"];
  date: string;
  authors: Person[];
  pages: number;
  pdf: { href: string; size: string };
  doi?: string;
  cover: Picture;
  findings: { title: string; body: string }[];
  contents: { title: string; page: number }[];
  method: string;
  keywords: string[];
  /** Borrador: no se publica (ni página, ni enlaces, ni mapa del sitio). Quitarlo para publicar el informe. */
  draft?: boolean;
};

/* ——— Texto provisional (solo para los informes en borrador) ——— */

const L = {
  short: "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.",
  a: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer posuere erat a ante venenatis dapibus posuere velit aliquet. Cras mattis consectetur purus sit amet fermentum. Donec ullamcorper nulla non metus auctor fringilla, vestibulum id ligula porta felis euismod semper.",
  b: "Maecenas faucibus mollis interdum. Vivamus sagittis lacus vel augue laoreet rutrum faucibus dolor auctor. Aenean lacinia bibendum nulla sed consectetur. Nullam quis risus eget urna mollis ornare vel eu leo. Curabitur blandit tempus porttitor, etiam porta sem malesuada magna mollis euismod.",
  c: "Sed posuere consectetur est at lobortis. Duis mollis, est non commodo luctus, nisi erat porttitor ligula, eget lacinia odio sem nec elit. Praesent commodo cursus magna, vel scelerisque nisl consectetur et. Fusce dapibus, tellus ac cursus commodo, tortor mauris condimentum nibh.",
  d: "Nulla vitae elit libero, a pharetra augue. Donec id elit non mi porta gravida at eget metus. Morbi leo risus, porta ac consectetur ac, vestibulum at eros. Etiam porta sem malesuada magna mollis euismod, cum sociis natoque penatibus et magnis dis parturient montes.",
  quote: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Donec sed odio dui, nullam id dolor id nibh ultricies vehicula ut id elit.",
};

const team: Person[] = [
  { name: "Nombre Apellido", role: "Investigadora principal" },
  { name: "Nombre Apellido", role: "Investigador asociado" },
];

/* ——— Informes (Investigación) ——— */

export const reports: Report[] = [
  {
    slug: "lorem-ipsum-confianza-instituciones-2026",
    draft: true,
    title: "Lorem ipsum dolor sit amet consectetur",
    subtitle: "Informe anual sobre la confianza en las instituciones europeas, 2026",
    summary: [L.a, L.b, L.c],
    line: "democracia",
    date: "2026-11-18",
    authors: team,
    pages: 84,
    pdf: { href: "/informes/lorem-ipsum-confianza-instituciones-2026.pdf", size: "PDF · 3,2 MB" },
    doi: "10.5281/zenodo.0000001",
    cover: { src: "/home/confianza.jpg", alt: "Lorem ipsum: imagen de portada del informe." },
    findings: [
      { title: "Lorem ipsum dolor", body: L.short },
      { title: "Consectetur adipiscing", body: L.short },
      { title: "Sed do eiusmod", body: L.short },
    ],
    contents: [
      { title: "Resumen ejecutivo", page: 4 },
      { title: "Lorem ipsum dolor sit amet", page: 9 },
      { title: "Consectetur adipiscing elit", page: 23 },
      { title: "Integer posuere erat a ante", page: 41 },
      { title: "Cras mattis consectetur purus", page: 58 },
      { title: "Conclusiones y recomendaciones", page: 72 },
      { title: "Anexo metodológico", page: 78 },
    ],
    method: L.d,
    keywords: ["confianza", "instituciones europeas", "lorem ipsum"],
  },
  {
    slug: "lorem-ipsum-consulta-previa-municipios",
    draft: true,
    title: "Integer posuere erat a ante venenatis",
    subtitle: "La consulta pública previa en los municipios europeos",
    summary: [L.b, L.c, L.d],
    line: "innovacion",
    date: "2026-07-02",
    authors: team,
    pages: 62,
    pdf: { href: "/informes/lorem-ipsum-consulta-previa-municipios.pdf", size: "PDF · 2,4 MB" },
    doi: "10.5281/zenodo.0000002",
    cover: { src: "/home/pleno.jpg", alt: "Lorem ipsum: imagen de portada del informe." },
    findings: [
      { title: "Integer posuere", body: L.short },
      { title: "Erat a ante", body: L.short },
      { title: "Venenatis dapibus", body: L.short },
    ],
    contents: [
      { title: "Resumen ejecutivo", page: 3 },
      { title: "Integer posuere erat a ante", page: 8 },
      { title: "Venenatis dapibus posuere", page: 21 },
      { title: "Velit aliquet", page: 37 },
      { title: "Conclusiones", page: 54 },
    ],
    method: L.a,
    keywords: ["municipios", "consulta previa", "lorem ipsum"],
  },
  {
    slug: "lorem-ipsum-quien-participa",
    draft: true,
    title: "Cras mattis consectetur purus sit amet",
    subtitle: "Quién llega a la participación pública y quién se queda fuera",
    summary: [L.c, L.a],
    line: "publico",
    date: "2026-03-14",
    authors: team,
    pages: 48,
    pdf: { href: "/informes/lorem-ipsum-quien-participa.pdf", size: "PDF · 1,9 MB" },
    cover: { src: "/home/investigacion.jpg", alt: "Lorem ipsum: imagen de portada del informe." },
    findings: [
      { title: "Cras mattis", body: L.short },
      { title: "Consectetur purus", body: L.short },
      { title: "Sit amet fermentum", body: L.short },
    ],
    contents: [
      { title: "Resumen ejecutivo", page: 3 },
      { title: "Cras mattis consectetur", page: 7 },
      { title: "Purus sit amet", page: 19 },
      { title: "Conclusiones", page: 41 },
    ],
    method: L.b,
    keywords: ["participación", "desigualdad", "lorem ipsum"],
  },
];

/* ——— Artículos (Publicaciones) ——— */

export const articles: Article[] = [democraciaInfraconstitucional];

/** Traducciones al inglés. */
export const articlesEn: Article[] = [infraConstitutionalDemocracy];

export const articlesFor = (lang: Lang) => (lang === "es" ? articles : articlesEn);

/* ——— Consultas ——— */

const byDateDesc = <T extends { date: string }>(list: T[]) => [...list].sort((a, b) => b.date.localeCompare(a.date));

export const sortedArticles = (lang: Lang = "es") => byDateDesc(articlesFor(lang));
/** Informes publicados: los borradores no aparecen en ninguna parte de la web. */
export const publishedReports = () => reports.filter((item) => !item.draft);
export const sortedReports = () => byDateDesc(publishedReports());

export const articleBySlug = (slug: string, lang: Lang = "es") => articlesFor(lang).find((item) => item.slug === slug);

/** El mismo artículo en el otro idioma, si está traducido. */
export function articleTranslation(article: Article, to: Lang): Article | undefined {
  const slug = translatedSlug(article.slug, article.lang, to);
  return slug ? articleBySlug(slug, to) : undefined;
}
export const reportBySlug = (slug: string) => publishedReports().find((item) => item.slug === slug);

export const articlesForReport = (slug: string) => sortedArticles().filter((item) => item.report === slug);

/** Otros textos para seguir leyendo: primero los del mismo tema. */
export function relatedArticles(article: Article, count = 3): Article[] {
  const others = sortedArticles(article.lang).filter((item) => item.slug !== article.slug);
  const same = others.filter((item) => item.line === article.line);
  const rest = others.filter((item) => item.line !== article.line);
  return [...same, ...rest].slice(0, count);
}

/** Texto de búsqueda de un artículo: título, entradilla, temas, etiquetas y autoría. */
export function articleSearchText(article: Article): string {
  return normalizeSearch(
    [article.title, article.dek, lineLabel(article.line, article.lang) ?? "", ...article.tags, ...article.authors.map((person) => person.name)].join(" "),
  );
}

/** Palabras del cuerpo de un artículo (texto corrido, listas, fichas y secuencias). */
export function articleWordCount(article: Article): number {
  return article.body
    .map((block) => {
      if (block.type === "p" || block.type === "h2" || block.type === "h3" || block.type === "quote") return block.text;
      if (block.type === "list") return block.items.join(" ");
      if (block.type === "cards") return block.items.map((item) => `${item.title} ${item.body}`).join(" ");
      if (block.type === "flow") return block.steps.map((step) => `${step.title} ${step.body}`).join(" ");
      return "";
    })
    .join(" ")
    .split(/\s+/)
    .filter(Boolean).length;
}

/** Minutos de lectura a 220 palabras por minuto. */
export function readingMinutes(article: Article): number {
  return Math.max(1, Math.round(articleWordCount(article) / 220));
}

/** Cita recomendada en formato APA. */
export function reportCitation(report: Report, publisher: string): string {
  const names = report.authors.map((person) => person.name).join(", ");
  const year = report.date.slice(0, 4);
  const doi = report.doi ? ` https://doi.org/${report.doi}` : "";
  return `${names} (${year}). ${report.title}: ${report.subtitle}. ${publisher}.${doi}`;
}

export { SUBSTACK_URL };
