import Link from "next/link";
import { StatusBadge } from "@/components/admin/status-badge";
import { closingNoticeLabel } from "@/lib/closing-window";
import { formatCalendarDate, formatDateTime } from "@/lib/format-date";
import { readMunicipalOverview } from "@/server/services/municipality";

export const dynamic = "force-dynamic";

export default async function AdminHomePage() {
  let overview;
  try {
    overview = await readMunicipalOverview();
  } catch (error) {
    console.error(error);
    return (
      <div className="tile px-5 py-6">
        <p className="text-sm leading-relaxed">
          No se ha podido leer el estado del municipio. Si la base es Supabase, aplica las migraciones de
          supabase/migrations, incluida la 008.
        </p>
      </div>
    );
  }

  const indicators = [
    { label: "Consultas activas", value: overview.activeConsultations },
    { label: "Censo ciego", value: overview.blindCensus },
    { label: "Votos registrados", value: overview.votes },
    { label: "Propuestas por moderar", value: overview.pendingProposals },
  ];

  return (
    <div className="flex w-full flex-col gap-3">
      <p className="px-1 text-sm leading-relaxed text-muted-foreground">
        Cada persona identificada con Cl@ve o certificado cuenta una vez. Su respuesta se puede cambiar hasta el cierre.
      </p>

      <dl className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {indicators.map((indicator) => (
          <div key={indicator.label} className="tile flex flex-col px-5 py-4">
            <dt className="text-sm text-muted-foreground">{indicator.label}</dt>
            <dd className="terminal-numeric mt-auto pt-3 text-5xl leading-none">{indicator.value}</dd>
          </div>
        ))}
      </dl>

      <div className="grid items-start gap-3 lg:grid-cols-2">
      <section className="tile px-5 py-5" aria-labelledby="closing-notices">
        <h2 id="closing-notices" className="text-lg font-semibold tracking-tight">
          Cierres en menos de una semana
        </h2>
        {overview.closingSoon.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">
            Ninguna consulta activa llega a su fecha límite en los próximos siete días.
          </p>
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
                  <span className="text-sm font-medium text-highlight-ink">{closingNoticeLabel(notice.daysLeft)}</span>
                  <Link href={`/admin/topics/${notice.id}`} className="text-sm text-foreground hover:underline">
                    Abrir expediente
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="tile px-5 py-5" aria-labelledby="recent-consultations">
        <h2 id="recent-consultations" className="text-lg font-semibold tracking-tight">
          Últimas consultas modificadas
        </h2>
        {overview.recent.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">Todavía no hay expedientes.</p>
        ) : (
          <ul className="mt-4 divide-y divide-border">
            {overview.recent.map((topic) => (
              <li key={topic.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div>
                  <p className="text-sm font-medium">{topic.title}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {topic.fileNumber || "Sin número"} · {formatDateTime(topic.updatedAt)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={topic.status} />
                  <Link href={`/admin/topics/${topic.id}`} className="text-sm hover:underline">
                    Abrir expediente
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
