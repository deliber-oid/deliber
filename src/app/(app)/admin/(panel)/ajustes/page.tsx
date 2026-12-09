import type { Metadata } from "next";
import Link from "next/link";
import { ThemeToggle } from "@/components/theme/theme-toggle";

export const metadata: Metadata = {
  title: "Ajustes",
};

export default function AdminSettingsPage() {
  return (
    <div className="flex w-full flex-col gap-3">
      <p className="px-1 text-sm leading-relaxed text-muted-foreground">
        Apariencia de la aplicación. La ficha del ayuntamiento está en Entidad, y la sesión en Perfil.
      </p>
      <div className="grid items-start gap-3 lg:grid-cols-2">
      <section className="tile flex flex-wrap items-center justify-between gap-4 px-5 py-4">
        <div>
          <h2 className="text-sm font-semibold">Apariencia</h2>
          <p className="mt-1 text-sm text-muted-foreground">Claro u oscuro, guardado en este navegador.</p>
        </div>
        <ThemeToggle showLabel />
      </section>
      <section className="tile px-5 py-4 text-sm leading-relaxed text-muted-foreground">
        <h2 className="font-semibold text-foreground">Barra lateral</h2>
        <p className="mt-2">
          El botón junto al nombre la reduce a iconos. La lista del centro muestra como máximo ocho expedientes y se
          puede buscar. Al abrir uno, sus páginas sustituyen a la lista; la flecha vuelve al inventario.
        </p>
        <Link href="/admin/entidad" className="mt-3 inline-block font-medium text-highlight-ink hover:underline">
          Ir a Entidad
        </Link>
      </section>
      </div>
    </div>
  );
}
