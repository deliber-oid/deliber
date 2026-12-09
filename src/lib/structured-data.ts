/**
 * Datos estructurados (schema.org) comunes a la web pública.
 *
 * La organización y el sitio se declaran una sola vez (en el layout de cada idioma) con un `@id`
 * estable; el resto de páginas los referencian por ese `@id`. Así buscadores y asistentes de IA
 * enlazan cada artículo con quién lo publica, quién lo firma y dónde más está presente.
 */
import { CONTACT_EMAIL } from "@/config/web-content";
import { FOUNDER, LINKEDIN_URL, PRODUCT_NAME, SITE_TITLE, SITE_URL, SUBSTACK_URL } from "@/config/product";
import { path, type Lang } from "@/i18n/locales";
import { SITE } from "@/i18n/site";

export const ORGANIZATION_ID = `${SITE_URL}/#organization`;
export const FOUNDER_ID = `${SITE_URL}/#founder`;
export const websiteId = (lang: Lang) => `${SITE_URL}${lang === "es" ? "" : "/en"}/#website`;

/** URL absoluta a partir de una ruta del sitio. */
export const absoluteUrl = (route: string) => (route.startsWith("http") ? route : `${SITE_URL}${route === "/" ? "" : route}`);

const ROLE = { es: FOUNDER.role, en: "Founder and director" };

const KNOWS_ABOUT = {
  es: [
    "Innovación democrática",
    "Participación ciudadana",
    "Democracia deliberativa",
    "Consulta pública previa",
    "Calidad democrática",
    "Confianza institucional",
    "Tecnología cívica",
  ],
  en: [
    "Democratic innovation",
    "Citizen participation",
    "Deliberative democracy",
    "Public consultation",
    "Quality of democracy",
    "Institutional trust",
    "Civic technology",
  ],
};

/** Organización, sitio web y fundador: el grafo base de todas las páginas públicas de un idioma. */
export function siteGraph(lang: Lang) {
  const site = SITE[lang];
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ResearchOrganization",
        "@id": ORGANIZATION_ID,
        name: SITE_TITLE,
        alternateName: [PRODUCT_NAME, SITE.en.title],
        description: site.description,
        url: SITE_URL,
        logo: { "@type": "ImageObject", url: absoluteUrl("/icon-512.png"), width: 512, height: 512 },
        email: CONTACT_EMAIL,
        contactPoint: {
          "@type": "ContactPoint",
          contactType: lang === "es" ? "Contacto general" : "General enquiries",
          email: CONTACT_EMAIL,
          availableLanguage: ["es", "en"],
        },
        knowsLanguage: ["es", "en"],
        sameAs: [LINKEDIN_URL, SUBSTACK_URL],
        founder: { "@id": FOUNDER_ID },
        areaServed: ["ES", "EU"],
        knowsAbout: KNOWS_ABOUT[lang],
      },
      {
        "@type": "WebSite",
        "@id": websiteId(lang),
        name: site.homeTitle,
        alternateName: PRODUCT_NAME,
        description: site.description,
        url: absoluteUrl(path(lang, "home")),
        inLanguage: site.inLanguage,
        publisher: { "@id": ORGANIZATION_ID },
      },
      {
        "@type": "Person",
        "@id": FOUNDER_ID,
        name: FOUNDER.name,
        jobTitle: ROLE[lang],
        image: absoluteUrl(FOUNDER.image),
        url: absoluteUrl(path(lang, "about")),
        sameAs: [FOUNDER.linkedin],
        worksFor: { "@id": ORGANIZATION_ID },
      },
    ],
  };
}

/** Persona autora: el fundador se enlaza a su ficha; el resto, solo por nombre. */
export function personRef(name: string) {
  return name === FOUNDER.name ? { "@id": FOUNDER_ID } : { "@type": "Person", name };
}

/** Migas de pan: lista de [nombre, ruta] desde la portada del idioma. */
export function breadcrumbs(items: [name: string, route: string][], lang: Lang = "es") {
  const home: [string, string] = [lang === "es" ? "Inicio" : "Home", path(lang, "home")];
  return {
    "@type": "BreadcrumbList",
    itemListElement: [home, ...items].map(([name, route], index) => ({
      "@type": "ListItem",
      position: index + 1,
      name,
      item: absoluteUrl(route),
    })),
  };
}
