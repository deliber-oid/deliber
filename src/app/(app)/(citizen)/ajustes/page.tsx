import type { Metadata } from "next";
import Link from "next/link";
import { ThemeToggle } from "@/components/theme/theme-toggle";

export const metadata: Metadata = {
  title: "Ajustes",
};

export default function CitizenSettingsPage() {
  return (
    <div className="flex w-full flex-col gap-3">
      <p className="px-1 text-sm leading-relaxed text-muted-foreground">
        El tema y el ancho de la barra se guardan en este navegador. No forman parte del expediente.
      </p>
      <div className="grid items-start gap-3 lg:grid-cols-2">
      <section className="tile flex flex-wrap items-center justify-between gap-4 px-5 py-4">
        <div>
          <h2 className="text-sm font-semibold">Apariencia</h2>
          <p className="mt-1 text-sm text-muted-foreground">Claro u oscuro. El mismo control está en la barra inferior.</p>
        </div>
        <ThemeToggle showLabel />
      </section>
      <section className="tile px-5 py-4 text-sm leading-relaxed">
        <h2 className="font-semibold">Barra lateral</h2>
        <p className="mt-2 text-muted-foreground">
          El botón junto al nombre minimiza la barra a iconos. Con la barra cerrada, el de abrirla aparece al pasar el cursor por el logo. En el centro está la lista de
          expedientes: al elegir uno, sus páginas entran con una transición y la flecha regresa a la lista.
        </p>
        <Link href="/funcionamiento" className="mt-3 inline-block font-medium text-highlight-ink hover:underline">
          Funcionamiento de la participación
        </Link>
      </section>
      </div>
    </div>
  );
}
