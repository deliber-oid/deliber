import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    root: path.join(process.cwd()),
  },
  poweredByHeader: false,
  // Hay un layout raíz por idioma (y otro para la herramienta): el 404 común va en app/global-not-found.tsx.
  // Sin caché persistente de Turbopack en desarrollo: tras borrar carpetas de rutas (p. ej. /europa) la caché
  // guardada seguía compilándolas, fallaba y el navegador recargaba sin parar.
  experimental: { globalNotFound: true, turbopackFileSystemCacheForDev: false },
  async redirects() {
    return [
      { source: "/observatorio", destination: "/investigacion", permanent: false },
      { source: "/observatorio/cuadernos", destination: "/publicaciones", permanent: false },
      { source: "/observatorio/preguntas", destination: "/publicaciones", permanent: false },
      { source: "/observatorio/aula", destination: "/que-hacemos", permanent: false },
      { source: "/observatorio/relatos", destination: "/publicaciones", permanent: false },
      { source: "/observatorio/:path*", destination: "/investigacion", permanent: false },
      // Antiguas fichas temáticas: ahora Investigación son informes y Publicaciones, artículos.
      { source: "/investigacion/:slug(confianza|local|participacion|desacuerdo)", destination: "/investigacion", permanent: true },
      { source: "/publicaciones/:slug(cuadernos|preguntas|notas|metodo|aula|paises)", destination: "/publicaciones", permanent: true },
      // Antigua sección «Europa»: ahora la página es «¿Qué hacemos?».
      { source: "/europa", destination: "/que-hacemos", permanent: true },
      { source: "/europa/:path*", destination: "/que-hacemos", permanent: true },
      { source: "/deliberar", destination: "/software", permanent: false },
      { source: "/deliberar/:slug", destination: "/software", permanent: false },
      { source: "/sumate", destination: "/contacto", permanent: false },
      { source: "/colaborar", destination: "/contacto", permanent: false },
    ];
  },
  serverExternalPackages: ["@react-pdf/renderer"],
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Referrer-Policy", value: "no-referrer" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Permissions-Policy", value: "interest-cohort=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
