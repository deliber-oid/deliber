import type { ReactNode } from "react";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import { PRODUCT_NAME, SITE_TITLE } from "@/config/product";
import { AppPreferences } from "@/components/theme/app-preferences";
import { RootDocument, rootMetadata, rootViewport } from "@/app/_shared/root-document";

export const metadata: Metadata = {
  ...rootMetadata("es"),
  title: {
    default: PRODUCT_NAME,
    template: `%s · ${PRODUCT_NAME}`,
  },
  description: `${SITE_TITLE}. En el trabajo de campo, lees una frase y dices si estás de acuerdo.`,
  // La herramienta no es contenido público: que no se indexe aunque algún día se abra.
  robots: { index: false, follow: false },
};

export const viewport = rootViewport;

export default async function AppGroupLayout({ children }: { children: ReactNode }) {
  const jar = await cookies();
  const theme = jar.get("agora-theme")?.value === "dark" ? "dark" : "light";
  const collapsed = jar.get("agora-sidebar")?.value === "collapsed";

  return (
    <RootDocument lang="es">
      <AppPreferences initialTheme={theme} initialCollapsed={collapsed}>
        {children}
      </AppPreferences>
    </RootDocument>
  );
}
