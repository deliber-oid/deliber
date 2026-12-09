import type { Metadata } from "next";
import { PillLink } from "@/components/ui/pill";
import { WebShell } from "@/components/web/shell";
import { RootDocument, rootMetadata } from "@/app/_shared/root-document";

export const metadata: Metadata = { ...rootMetadata("es"), title: "Esta página no existe", robots: { index: false } };

/** Direcciones que no existen (con varios layouts raíz, sustituye al antiguo app/not-found.tsx). */
export default function GlobalNotFound() {
  return (
    <RootDocument lang="es">
      <WebShell lang="es">
        <div className="mx-auto max-w-xl px-4 py-16 text-center">
          <p className="text-sm font-medium text-highlight-ink">No está</p>
          <h1 className="mt-3 text-[clamp(2.2rem,4vw,3.2rem)] font-medium leading-[0.96] tracking-[-0.05em]">
            Esta página no existe
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">El enlace puede estar antiguo. Puedes volver al inicio.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <PillLink href="/">Ir al inicio</PillLink>
          </div>
        </div>
      </WebShell>
    </RootDocument>
  );
}
