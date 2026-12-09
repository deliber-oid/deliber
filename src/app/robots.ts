import type { MetadataRoute } from "next";
import { SITE_URL } from "@/config/product";

/** Rutas de la herramienta y de la API: no son contenido público. */
const PRIVATE = [
  "/admin",
  "/api/",
  "/consultas",
  "/participar",
  "/inicio",
  "/estadisticas",
  "/funcionamiento",
  "/perfil",
  "/ajustes",
  "/topic/",
];

/**
 * Todo el contenido público queda abierto a buscadores y a asistentes de IA
 * (GPTBot, ClaudeBot, PerplexityBot, Google-Extended…): queremos que nos citen.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: PRIVATE }],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
