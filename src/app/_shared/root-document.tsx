import type { ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import { Inter_Tight } from "next/font/google";
import { FOUNDER, PRODUCT_NAME, SITE_TITLE, SITE_URL } from "@/config/product";
import type { Lang } from "@/i18n/locales";
import { ogImage, SITE } from "@/i18n/site";
import "@/app/globals.css";

/*
 * Documento raíz compartido. Cada grupo de rutas (web en español, web en inglés y herramienta)
 * tiene su propio layout raíz para poder declarar su idioma en <html lang>.
 */

const interTight = Inter_Tight({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-tight",
});

const CATEGORY = {
  es: "Investigación sobre democracia y participación ciudadana",
  en: "Research on democracy and citizen participation",
};

/** Metadatos comunes a todas las páginas de un idioma. */
export function rootMetadata(lang: Lang): Metadata {
  const site = SITE[lang];
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: site.homeTitle, template: `%s · ${PRODUCT_NAME}` },
    description: site.description,
    applicationName: PRODUCT_NAME,
    authors: [{ name: FOUNDER.name, url: FOUNDER.linkedin }],
    creator: SITE_TITLE,
    publisher: SITE_TITLE,
    category: CATEGORY[lang],
    icons: {
      icon: [
        { url: "/icon.svg", type: "image/svg+xml" },
        { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
        { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
      ],
      apple: { url: "/apple-icon.png", sizes: "180x180" },
    },
    openGraph: {
      type: "website",
      siteName: PRODUCT_NAME,
      locale: site.locale,
      title: site.homeTitle,
      description: site.description,
      images: [ogImage(lang)],
    },
    // Sin título ni descripción: así Next los toma del Open Graph de cada página.
    twitter: { card: "summary_large_image" },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, "max-snippet": -1, "max-image-preview": "large", "max-video-preview": -1 },
    },
    formatDetection: { telephone: false, address: false, email: false },
  };
}

export const rootViewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#efefed",
};

export function RootDocument({ lang, children }: { lang: Lang; children: ReactNode }) {
  return (
    <html lang={lang} className={interTight.variable} suppressHydrationWarning>
      <body className="min-h-dvh font-sans">{children}</body>
    </html>
  );
}
