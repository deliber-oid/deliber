import type { Metadata } from "next";
import Link from "next/link";
import { PillLink } from "@/components/ui/pill";
import { formatCalendarDate } from "@/lib/format-date";
import { readPublicPulse } from "@/server/services/topics";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Inicio",
};

export default async function CitizenHomePage() {
  let pulse;
  try {
    pulse = await readPublicPulse();
  } catch (error) {
    console.error(error);
    return (
      <div className="tile px-5 py-6">
        <p className="text-sm leading-relaxed text-muted-foreground">No se ha podido abrir el inicio.</p>
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="min-w-0 flex-1 text-sm leading-relaxed text-muted-foreground">
          Eliges una consulta previa, lees de qué va y dices si estás de acuerdo con cada afirmación. Puedes cambiar
          cualquier respuesta hasta que cierre el plazo.
        </p>
        <div className="flex flex-wrap gap-2">
          <PillLink href="/consultas">Ver consultas</PillLink>
          <PillLink href="/funcionamiento" tone="line">
            Cómo funciona
          </PillLink>
        </div>
      </div>

      <dl className="grid gap-3 sm:grid-cols-3">
        {[
          { label: "Consultas abiertas", value: pulse.openCount },
          { label: "Consultas cerradas", value: pulse.closedCount },
          { label: "Personas", value: pulse.people },
        ].map((item) => (
          <div key={item.label} className="tile flex flex-col px-5 py-4">
            <dt className="text-sm text-muted-foreground">{item.label}</dt>
            <dd className="terminal-numeric mt-auto pt-3 text-5xl leading-none">{item.value}</dd>
          </div>
        ))}
      </dl>

      <section className="tile px-5 py-5" aria-labelledby="open-now">
        <h2 id="open-now" className="text-lg font-semibold tracking-tight">
          Ahora mismo
        </h2>
        {pulse.open.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">No hay consultas abiertas.</p>
        ) : (
          <ul className="mt-4 divide-y divide-border">
            {pulse.open.slice(0, 4).map((topic) => (
              <li key={topic.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div>
                  <p className="text-sm font-medium">{topic.title}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {topic.fileNumber || "Sin número"} · hasta {formatCalendarDate(topic.participationDeadline)}
                  </p>
                </div>
                <Link href={`/consultas/${topic.id}`} className="text-sm font-medium text-highlight-ink hover:underline">
                  Entrar
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
