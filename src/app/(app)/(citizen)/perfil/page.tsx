import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Perfil",
};

export default function CitizenProfilePage() {
  return (
    <div className="grid items-start gap-3 lg:grid-cols-2">
      <section className="tile px-5 py-5 text-sm leading-relaxed text-muted-foreground">
        Entras con Cl@ve o con certificado electrónico. Si tu territorio es el de la consulta, cuentas una vez y puedes
        cambiar cualquier respuesta hasta el cierre. El censo conserva el resumen de esa identidad, no el documento.
      </section>
      <section className="tile px-6 py-5 text-sm leading-relaxed">
        <h2 className="font-semibold">En esta sesión</h2>
        <p className="mt-2 text-muted-foreground">
          No hay un nombre que escribir. La aplicación no te pide correo ni contraseña. Lo que queda asociado a ti es
          la respuesta vigente de cada afirmación.
        </p>
        <div className="mt-4 flex flex-wrap gap-4">
          <Link href="/funcionamiento" className="font-medium text-highlight-ink hover:underline">
            Cómo funciona
          </Link>
          <Link href="/legal/privacidad" className="font-medium text-highlight-ink hover:underline">
            Privacidad
          </Link>
          <Link href="/" className="font-medium text-highlight-ink hover:underline">
            Volver a la web
          </Link>
        </div>
      </section>
    </div>
  );
}
