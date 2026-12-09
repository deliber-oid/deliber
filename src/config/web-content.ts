import { path, type Lang } from "@/i18n/locales";

export const CONTACT_EMAIL = "hello@deliber.eu";

/** Los botones de «Escríbenos» abren el correo: no hay página de contacto. */
export const CONTACT_MAILTO = `mailto:${CONTACT_EMAIL}`;

/** Preguntas frecuentes de «¿Qué hacemos?», también en los datos estructurados (FAQPage) y en llms.txt. */
export const faq = {
  es: [
    {
      q: "¿Qué es Deliber?",
      a: "Deliber es un observatorio independiente de investigación para mejorar la calidad democrática mediante mecanismos de participación ciudadana. Analizamos con datos qué está fallando en nuestras instituciones públicas y proponemos soluciones basadas en la integración de las prácticas democráticas europeas y la innovación tecnológica.",
    },
    {
      q: "¿Qué es una consulta pública previa?",
      a: "Es el trámite del artículo 133.1 de la Ley 39/2015 por el que una administración debe preguntar a la ciudadanía antes de redactar una norma. La ley obliga a hacerla, pero no dice cómo. Nuestro trabajo empieza por medir si se cumple de verdad: plazos, participación y qué se hace con lo que se dice.",
    },
    {
      q: "¿De dónde salen vuestros datos?",
      a: "De fuentes públicas: portales de transparencia y participación, boletines oficiales y expedientes administrativos. Recogemos plazos reales, tasas de participación y la trazabilidad de las alegaciones, y citamos de dónde sale cada dato para que cualquiera pueda comprobarlo.",
    },
    {
      q: "¿En qué estado está la herramienta?",
      a: "Deliber está en desarrollo. Buscamos administraciones con una consulta a la vista para probarla con un caso real. Toda la explicación está en la página de Deliber.",
    },
    {
      q: "¿Cómo puedo colaborar?",
      a: "Si trabajas en una institución, investigas en gobernanza o quieres aportar al desarrollo de la herramienta, escríbenos a hello@deliber.eu.",
    },
    ],
  en: [
    {
      q: "What is Deliber?",
      a: "Deliber is an independent research observatory that works to improve the quality of democracy through citizen participation. We use data to analyse what is failing in our public institutions and propose solutions that bring together European democratic practice and technological innovation.",
    },
    {
      q: "What is a prior public consultation?",
      a: "It is the procedure, set out in Article 133.1 of Spanish Law 39/2015, by which a public administration must ask citizens for their views before drafting a regulation. The law makes it compulsory but does not say how it should be done. Our work starts by measuring whether it really happens: deadlines, participation and what is done with what people say.",
    },
    {
      q: "Where does your data come from?",
      a: "From public sources: transparency and participation portals, official gazettes and administrative records. We collect real deadlines, participation rates and how submissions are followed up, and we cite where every figure comes from so that anyone can check it.",
    },
    {
      q: "What stage is the tool at?",
      a: "Deliber is in development. We are looking for public administrations with an upcoming consultation to test it on a real case. The full explanation is on the Deliber page.",
    },
    {
      q: "How can I collaborate?",
      a: "If you work in an institution, research governance or want to contribute to developing the tool, write to us at hello@deliber.eu.",
    },
  ],
} satisfies Record<Lang, { q: string; a: string }[]>;

export const legalLinks = {
  es: [
    { label: "Privacidad", href: path("es", "privacy") },
    { label: "Aviso", href: path("es", "legalNotice") },
    { label: "Cookies", href: path("es", "cookies") },
  ],
  en: [
    { label: "Privacy", href: path("en", "privacy") },
    { label: "Legal notice", href: path("en", "legalNotice") },
    { label: "Cookies", href: path("en", "cookies") },
  ],
} satisfies Record<Lang, { label: string; href: string }[]>;

/**
 * Responsable de la web. Sin actividad económica no hace falta publicar NIF ni domicilio,
 * pero la política de privacidad debe decir quién trata los datos: basta un nombre y el correo.
 */
export const LEGAL_OWNER = {
  name: "Alejandro Peñaver Coll",
  /** Empresa que aloja la web y la base de datos, con el país de sus servidores. */
  hosting: "[Proveedor de alojamiento y país de los servidores]",
};

/** Clave en localStorage que recuerda que el aviso de cookies ya se cerró. */
export const COOKIE_NOTICE_KEY = "deliber-aviso-cookies";
