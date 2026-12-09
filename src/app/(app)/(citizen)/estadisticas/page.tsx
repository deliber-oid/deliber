import type { Metadata } from "next";
import Link from "next/link";
import { formatCalendarDate } from "@/lib/format-date";
import { readPublicPulse } from "@/server/services/topics";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Estadísticas",
  description: "Recuentos públicos de las consultas: personas y votos, sin nombres.",
};

export default async function CitizenStatsPage() {
  let pulse;
  try {
    pulse = await readPublicPulse();
  } catch (error) {
    console.error(error);
    return (
      <div className="tile px-5 py-6">
        <p className="text-sm text-muted-foreground">No se han podido leer los recuentos.</p>
      </div>
    );
  }

  const indicators = [
    { label: "Consultas abiertas", value: pulse.openCount },
    { label: "Consultas cerradas", value: pulse.closedCount },
    { label: "Personas", value: pulse.people },
    { label: "Votos registrados", value: pulse.votes },
  ];

  return (
    <div className="flex w-full flex-col gap-3">
      <p className="px-1 text-sm leading-relaxed text-muted-foreground">
        Cada persona identificada cuenta una vez. Aquí solo ves totales: ni nombres, ni documentos, ni el texto de una
        respuesta suelta.
      </p>

      <dl className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {indicators.map((indicator) => (
          <div key={indicator.label} className="tile flex flex-col px-5 py-4">
            <dt className="text-sm text-muted-foreground">{indicator.label}</dt>
            <dd className="terminal-numeric mt-auto pt-3 text-5xl leading-none">{indicator.value}</dd>
          </div>
        ))}
      </dl>

      <section className="tile px-5 py-5" aria-labelledby="open-stats">
        <h2 id="open-stats" className="text-lg font-semibold tracking-tight">
          Consultas abiertas
        </h2>
        {pulse.open.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">No hay consultas abiertas.</p>
        ) : (
          <ul className="mt-4 divide-y divide-border">
            {pulse.open.map((topic) => (
              <li key={topic.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div>
                  <p className="text-sm font-medium">{topic.title}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {topic.fileNumber || "Sin número"} · límite {formatCalendarDate(topic.participationDeadline)}
                  </p>
                </div>
                <Link href={`/consultas/${topic.id}`} className="text-sm hover:underline">
                  Abrir
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
