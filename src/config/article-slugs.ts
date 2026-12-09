import type { Lang } from "@/i18n/locales";

/**
 * Parejas de artículos traducidos: la dirección de cada uno en los dos idiomas.
 * Va aparte de los textos para que el selector de idioma (en el navegador) no cargue los artículos enteros.
 */
export const ARTICLE_PAIRS: Record<Lang, string>[] = [{ es: "la-democracia-infraconstitucional", en: "infra-constitutional-democracy" }];

/** Dirección del mismo artículo en el otro idioma, si está traducido. */
export function translatedSlug(slug: string, from: Lang, to: Lang): string | undefined {
  return ARTICLE_PAIRS.find((pair) => pair[from] === slug)?.[to];
}
