import type { ReactNode } from "react";
import { WebShell } from "@/components/web/shell";
import { JsonLd } from "@/components/web/library/json-ld";
import { PRODUCT_NAME } from "@/config/product";
import { siteGraph } from "@/lib/structured-data";
import { RootDocument, rootMetadata, rootViewport } from "@/app/_shared/root-document";

export const metadata = rootMetadata("en");
export const viewport = rootViewport;

/** Web en inglés: todo cuelga de /en y declara <html lang="en">. */
export default function EnglishLayout({ children }: { children: ReactNode }) {
  return (
    <RootDocument lang="en">
      <link rel="alternate" type="application/rss+xml" title={`Publications · ${PRODUCT_NAME}`} href="/en/feed.xml" />
      <JsonLd data={siteGraph("en")} />
      <WebShell lang="en">{children}</WebShell>
    </RootDocument>
  );
}
