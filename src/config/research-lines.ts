import type { Lang } from "@/i18n/locales";

/**
 * Líneas de investigación: el tema de cada publicación y el filtro del índice.
 * Va en su propio archivo porque el índice (en el navegador) lo necesita sin cargar los artículos.
 */
export type ResearchLine = { id: string; label: string; description: string; en: { label: string; description: string } };

export const researchLines: ResearchLine[] = [
  {
    id: "democracia",
    label: "Democracia",
    description: "Cómo se sostiene la democracia: el apoyo que recibe, la confianza en sus instituciones y lo que la erosiona.",
    en: { label: "Democracy", description: "What sustains democracy: the support it receives, trust in its institutions and what erodes it." },
  },
  {
    id: "innovacion",
    label: "Innovación",
    description: "Nuevas formas de participar y decidir, y qué funciona cuando se ponen a prueba.",
    en: { label: "Innovation", description: "New ways of taking part and deciding, and what works when they are put to the test." },
  },
  {
    id: "publico",
    label: "Público",
    description: "La ciudadanía y la esfera pública: quién entra en la conversación y quién se queda fuera.",
    en: { label: "Public", description: "Citizens and the public sphere: who joins the conversation and who is left out." },
  },
];

export const lineById = (id: string) => researchLines.find((line) => line.id === id);

/** Nombre del tema en un idioma. */
export const lineLabel = (id: string, lang: Lang = "es") => {
  const line = lineById(id);
  return line ? (lang === "es" ? line.label : line.en.label) : undefined;
};

/** Texto en minúsculas y sin tildes, para buscar sin que importe cómo se escriba. */
export function normalizeSearch(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}
