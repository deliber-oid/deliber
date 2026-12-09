import type { Metadata } from "next";
import Link from "next/link";
import { StatusBadge } from "@/components/admin/status-badge";
import { closingNoticeLabel } from "@/lib/closing-window";
import { formatCalendarDate } from "@/lib/format-date";
import { listAdminTopics } from "@/server/services/admin-topics";
import { readMunicipalOverview } from "@/server/services/municipality";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Estadísticas",
};

export default async function AdminStatsPage() {
  let overview;
  let topics;
  try {
    [overview, topics] = await Promise.all([readMunicipalOverview(), listAdminTopics()]);
  } catch (error) {
    console.error(error);
    return (
      <div className="tile px-5 py-6">
        <p className="text-sm leading-relaxed">
          No se han podido leer los recuentos. Si la base es Supabase, aplica las migraciones de supabase/migrations.
        </p>
      </div>
    );
  }

  const byStatus = { draft: 0, active: 0, closed: 0 };
  let participants = 0;
  for (const row of topics) {
    byStatus[row.topic.status] += 1;
    participants += row.participants;
  }
  const bars = [
    { label: "Borrador", value: byStatus.draft, className: "bg-[#E8873A]" },
    { label: "Activa", value: byStatus.active, className: "bg-[#146C36]" },
    { label: "Cerrada", value: byStatus.closed, className: "bg-[#8A8A8A]" },
  ];
  const max = Math.max(1, ...bars.map((bar) => bar.value));
  const indicators = [
    { label: "Expedientes", value: topics.length },
    { label: "Consultas activas", value: overview.activeConsultations },
    { label: "Personas en el censo", value: overview.blindCensus },
    { label: "Participantes en expedientes", value: participants },
    { label: "Votos registrados", value: overview.votes },
    { label: "Propuestas por moderar", value: overview.pendingProposals },
  ];

  return (
    <div className="flex w-full flex-col gap-3">
      <p className="px-1 text-sm leading-relaxed text-muted-foreground">
        Totales del censo ciego y del inventario. Cada persona identificada cuenta una vez.
      </p>

      <dl className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {indicators.map((indicator) => (
          <div key={indicator.label} className="tile flex flex-col px-5 py-4">
            <dt className="text-sm text-muted-foreground">{indicator.label}</dt>
            <dd className="terminal-numeric mt-auto pt-3 text-5xl leading-none">{indicator.value}</dd>
          </div>
        ))}
      </dl>

      <div className="grid items-start gap-3 lg:grid-cols-2">
      <section className="tile px-5 py-5" aria-labelledby="status-mix">
        <h2 id="status-mix" className="text-lg font-semibold tracking-tight">
          Expedientes por estado
        </h2>
        <ul className="mt-4 space-y-3">
          {bars.map((bar) => (
            <li key={bar.label}>
              <div className="mb-1 flex items-baseline justify-between text-sm">
                <span>{bar.label}</span>
                <span className="terminal-numeric">{bar.value}</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-muted">
                <div className={`h-full rounded-full ${bar.className}`} style={{ width: `${(bar.value / max) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="tile px-5 py-5" aria-labelledby="closing-stats">
        <h2 id="closing-stats" className="text-lg font-semibold tracking-tight">
          Cierres en menos de una semana
        </h2>
        {overview.closingSoon.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">Ninguna consulta activa cierra en los próximos siete días.</p>
        ) : (
          <ul className="mt-4 divide-y divide-border">
            {overview.closingSoon.map((notice) => (
              <li key={notice.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div>
                  <p className="text-sm font-medium">{notice.title}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {notice.fileNumber || "Sin número"} · {formatCalendarDate(notice.endsOn)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status="active" />
                  <span className="text-sm font-medium text-highlight-ink">{closingNoticeLabel(notice.daysLeft)}</span>
                  <Link href={`/admin/topics/${notice.id}`} className="text-sm hover:underline">
                    Abrir
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
      </div>
    </div>
  );
}
