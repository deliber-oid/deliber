import type { ReactNode } from "react";
import { WebShell } from "@/components/web/shell";
import { JsonLd } from "@/components/web/library/json-ld";
import { PRODUCT_NAME } from "@/config/product";
import { siteGraph } from "@/lib/structured-data";
import { RootDocument, rootMetadata, rootViewport } from "@/app/_shared/root-document";

export const metadata = rootMetadata("es");
export const viewport = rootViewport;

export default function WebGroupLayout({ children }: { children: ReactNode }) {
  return (
    <RootDocument lang="es">
      {/* React lo sube al <head>. Va aquí y no en `metadata.alternates`, que cada página sustituye con su canónica. */}
      <link rel="alternate" type="application/rss+xml" title={`Publicaciones · ${PRODUCT_NAME}`} href="/feed.xml" />
      <JsonLd data={siteGraph("es")} />
      <WebShell lang="es">{children}</WebShell>
    </RootDocument>
  );
}
