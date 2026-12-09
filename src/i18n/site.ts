import type { Metadata } from "next";
import { HOME_TITLE, PRODUCT_NAME, SITE_DESCRIPTION, SITE_TITLE } from "@/config/product";
import type { Lang } from "@/i18n/locales";

/** Nombre, descripción y formato del sitio en cada idioma. */
export const SITE = {
  es: {
    title: SITE_TITLE,
    homeTitle: HOME_TITLE,
    description: SITE_DESCRIPTION,
    locale: "es_ES",
    inLanguage: "es-ES",
    ogImage: "/og.png",
  },
  en: {
    title: "Democratic Innovation Observatory",
    homeTitle: `${PRODUCT_NAME} · Democratic Innovation Observatory`,
    description:
      "The Democratic Innovation Observatory uses data to study how Europe deliberates, trusts and decides, and develops Deliber.",
    locale: "en_GB",
    inLanguage: "en-GB",
    ogImage: "/en/og.png",
  },
} as const satisfies Record<Lang, Record<string, string>>;

export const ogImage = (lang: Lang) => ({ url: SITE[lang].ogImage, width: 1200, height: 630, alt: SITE[lang].homeTitle });

/**
 * Metadatos de una página pública: título, descripción, canónica, hreflang y Open Graph.
 * `paths` lleva la ruta de la página en cada idioma que la tenga.
 */
export function pageMetadata({
  lang,
  title,
  description,
  paths,
  absoluteTitle = false,
}: {
  lang: Lang;
  title: string;
  description: string;
  paths: Partial<Record<Lang, string>>;
  /** Sin la plantilla «· Deliber» (portada y página de Deliber, que ya llevan el nombre). */
  absoluteTitle?: boolean;
}): Metadata {
  const url = paths[lang] ?? "/";
  const fullTitle = absoluteTitle ? title : `${title} · ${PRODUCT_NAME}`;
  const languages =
    paths.es && paths.en ? { es: paths.es, en: paths.en, "x-default": paths.es } : undefined;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: url, ...(languages ? { languages } : {}) },
    openGraph: {
      type: "website",
      siteName: PRODUCT_NAME,
      locale: SITE[lang].locale,
      ...(languages ? { alternateLocale: SITE[lang === "es" ? "en" : "es"].locale } : {}),
      url,
      title: fullTitle,
      description,
      images: [ogImage(lang)],
    },
  };
}
