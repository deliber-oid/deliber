export const PRODUCT_NAME = "Deliber";

/**
 * Página Investigación: oculta de momento. Con false no sale en el menú ni en el mapa del sitio,
 * sus direcciones dan 404 y no hay enlaces hacia ella. Cambiar a true para publicarla.
 */
export const SHOW_RESEARCH = false;

/** Página de Deliber en LinkedIn. */
export const LINKEDIN_URL = "https://www.linkedin.com/company/deliber-observatorio-de-innovaci%C3%B3n-democr%C3%A1tica/";

export const SITE_TITLE = "Observatorio de Innovación Democrática";

/** Descripción general del sitio: meta description por defecto, manifiesto, datos estructurados y llms.txt. */
export const SITE_DESCRIPTION =
  "El Observatorio de Innovación Democrática investiga con datos cómo se delibera, se confía y se decide en Europa, y desarrolla Deliber.";

/** Título de la portada y título por defecto de la pestaña. */
export const HOME_TITLE = `${PRODUCT_NAME} · ${SITE_TITLE}`;

/**
 * Dominio público: con él se generan las URL canónicas, las de Open Graph y el mapa del sitio.
 * Va con www porque deliber.eu redirige a www.deliber.eu. La variable solo hace falta para otro dominio.
 * Si la variable llega sin protocolo («deliber.eu»), se le añade https://; si no, new URL() rompe el build.
 */
const rawSiteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.deliber.eu").trim().replace(/\/+$/, "");
export const SITE_URL = /^https?:\/\//i.test(rawSiteUrl) ? rawSiteUrl : `https://${rawSiteUrl}`;

/** Perfil de Deliber en Substack: ahí se suscribe la gente y se reenvían los artículos completos. */
export const SUBSTACK_URL = (process.env.NEXT_PUBLIC_SUBSTACK_URL || "https://substack.com/@deliber").replace(/\/$/, "");

/** Fundador: firma los artículos y aparece en «Quiénes somos». */
export const FOUNDER = {
  name: "Alejandro Peña",
  role: "Fundador y director",
  linkedin: "https://www.linkedin.com/in/alejandropenja/",
  image: "/equipo/alejandro-pena.webp",
};

/** Imagen para compartir por defecto (la genera `app/og.png`). */
export const DEFAULT_OG_IMAGE = { url: "/og.png", width: 1200, height: 630, alt: HOME_TITLE };

/** Título de pestaña de una página interior: «Publicaciones · Deliber». */
const pageTitle = (title: string) => `${title} · ${PRODUCT_NAME}`;

/**
 * Open Graph de una página interior. Next sustituye el objeto entero del layout,
 * así que se repiten el nombre del sitio, el idioma y la imagen.
 */
export const pageOpenGraph = (title: string, url: string, description: string) => ({
  type: "website" as const,
  siteName: PRODUCT_NAME,
  locale: "es_ES",
  url,
  title: pageTitle(title),
  description,
  images: [DEFAULT_OG_IMAGE],
});
