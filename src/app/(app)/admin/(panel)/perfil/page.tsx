import type { Metadata } from "next";
import { LogoutButton } from "@/components/admin/logout-button";

export const metadata: Metadata = {
  title: "Perfil",
};

export default function AdminProfilePage() {
  return (
    <div className="grid items-start gap-3 lg:grid-cols-2">
      <section className="tile px-5 py-5 text-sm leading-relaxed text-muted-foreground">
        Quien administra entra por el acceso institucional. Esta ficha no guarda un nombre escrito a mano: la sesión es
        la del ayuntamiento.
      </section>
      <section className="tile flex flex-wrap items-center justify-between gap-4 px-5 py-4">
        <div>
          <h2 className="text-sm font-semibold">Panel institucional</h2>
          <p className="mt-1 text-sm text-muted-foreground">Cerrar la sesión vuelve a la pantalla de acceso.</p>
        </div>
        <LogoutButton />
      </section>
    </div>
  );
}
