/**
 * Idiomas de la web pública.
 *
 * El español vive en la raíz (/publicaciones) y el inglés bajo /en con rutas en inglés (/en/publications).
 * Cada página declara su par en el otro idioma (hreflang), y el selector ES/EN lleva a ese par.
 */
import { translatedSlug } from "@/config/article-slugs";

export type Lang = "es" | "en";

export const LANGS: Lang[] = ["es", "en"];

/** Páginas con versión en los dos idiomas. Las que no tienen par (Investigación, mientras esté oculta) no están aquí. */
export const ROUTES = {
  home: { es: "/", en: "/en" },
  publications: { es: "/publicaciones", en: "/en/publications" },
  about: { es: "/que-hacemos", en: "/en/what-we-do" },
  software: { es: "/software", en: "/en/software" },
  legalNotice: { es: "/legal/aviso", en: "/en/legal/notice" },
  privacy: { es: "/legal/privacidad", en: "/en/legal/privacy" },
  cookies: { es: "/legal/cookies", en: "/en/legal/cookies" },
} as const;

export type RouteKey = keyof typeof ROUTES;

/** Ruta de una página en un idioma. */
export const path = (lang: Lang, key: RouteKey) => ROUTES[key][lang];

/** Ruta de un artículo en un idioma. */
export const articlePath = (lang: Lang, slug: string) => `${ROUTES.publications[lang]}/${slug}`;

/** Idioma de una ruta: todo lo que cuelga de /en es inglés. */
export const langOf = (pathname: string): Lang => (pathname === "/en" || pathname.startsWith("/en/") ? "en" : "es");

export const OTHER: Record<Lang, Lang> = { es: "en", en: "es" };

/**
 * Página equivalente en el otro idioma, para el selector ES/EN.
 * Si la página no tiene traducción, lleva a la portada (o al índice de publicaciones) del otro idioma.
 */
export function switchPath(pathname: string, to: Lang): string {
  const from = langOf(pathname);
  if (from === to) return pathname;
  const clean = pathname.replace(/\/$/, "") || "/";
  for (const route of Object.values(ROUTES)) {
    if (route[from] === clean) return route[to];
  }
  const prefix = `${ROUTES.publications[from]}/`;
  if (clean.startsWith(prefix)) {
    const slug = translatedSlug(clean.slice(prefix.length), from, to);
    return slug ? articlePath(to, slug) : ROUTES.publications[to];
  }
  return ROUTES.home[to];
}
