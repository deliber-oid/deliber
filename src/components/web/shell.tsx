import type { ReactNode } from "react";
import { WebCookieBanner } from "@/components/web/cookie-banner";
import { WebFooter } from "@/components/web/footer";
import { WebFooterGate } from "@/components/web/footer-gate";
import { WebHeaderBar } from "@/components/web/header-bar";
import type { Lang } from "@/i18n/locales";

export function WebShell({ lang, children }: { lang: Lang; children: ReactNode }) {
  return (
    // Columna flexible: si la página es más corta que la pantalla, el contenido crece y el pie queda abajo del todo.
    <div className="flex min-h-screen flex-col bg-paper text-ink selection:bg-rose selection:text-ink lg:pl-[72px]">
      <WebHeaderBar lang={lang} />
      {/* También columna: una página corta puede estirar su última sección hasta el pie (ver Publicaciones). */}
      <main className="flex flex-1 flex-col">{children}</main>
      <WebFooterGate>
        <WebFooter lang={lang} />
      </WebFooterGate>
      <WebCookieBanner lang={lang} />
    </div>
  );
}
