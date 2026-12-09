import { PillLink } from "@/components/ui/pill";
import { formatCalendarDate } from "@/lib/format-date";
import { listPublicCatalog, usingLocalStore, type PublicConsultation } from "@/server/services/topics";

export const dynamic = "force-dynamic";

function ConsultationCard({ topic, closed }: { topic: PublicConsultation; closed: boolean }) {
  return (
    <li className="tile flex flex-col p-5">
      <p className="text-sm font-medium text-highlight-ink">{closed ? "Solo lectura" : "Abierta a deliberación"}</p>
      <h3 className="mt-2 text-xl font-medium tracking-[-0.03em]">{topic.title}</h3>
      <dl className="mt-4 grid gap-3 text-sm">
        <div>
          <dt className="text-muted-foreground">Órgano o concejalía promotora</dt>
          <dd className="mt-0.5 font-medium">{topic.department || "No consta"}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Expediente</dt>
          <dd className="terminal-numeric mt-0.5 font-medium">{topic.fileNumber || "No consta"}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Fecha límite de participación</dt>
          <dd className="mt-0.5 font-medium">{formatCalendarDate(topic.participationDeadline)}</dd>
        </div>
      </dl>
      <div className="mt-5">
        <PillLink href={`/consultas/${topic.id}`}>{closed ? "Ver resultados" : "Participar"}</PillLink>
      </div>
    </li>
  );
}

export default async function PublicConsultationsPage() {
  const { open, closed } = await listPublicCatalog();
  const local = process.env.NODE_ENV === "development" && usingLocalStore();

  return (
    <div className="flex w-full flex-col gap-3">
      <p className="px-1 text-sm leading-relaxed text-muted-foreground">
        No hace falta registro. Las abiertas admiten deliberación anónima. Las finalizadas se consultan en lectura:
        resultados e informe, sin votación.
      </p>

      {local ? (
        <p className="tile px-5 py-4 text-sm leading-relaxed text-muted-foreground">
          Entorno local sin Supabase: la sesión anónima se guarda en memoria hasta reiniciar el servidor.
        </p>
      ) : null}

      <section className="space-y-3" aria-labelledby="open-consultations">
        <h2 id="open-consultations" className="px-1 text-lg font-semibold tracking-tight">
          Consultas Abiertas
        </h2>
        {open.length === 0 ? (
          <p className="tile px-5 py-8 text-sm text-muted-foreground">No hay consultas abiertas.</p>
        ) : (
          <ul className="grid gap-3 md:grid-cols-2">
            {open.map((topic) => (
              <ConsultationCard key={topic.id} topic={topic} closed={false} />
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-3" aria-labelledby="closed-consultations">
        <h2 id="closed-consultations" className="px-1 text-lg font-semibold tracking-tight">
          Consultas Finalizadas
        </h2>
        {closed.length === 0 ? (
          <p className="tile px-5 py-8 text-sm text-muted-foreground">No hay consultas finalizadas.</p>
        ) : (
          <ul className="grid gap-3 md:grid-cols-2">
            {closed.map((topic) => (
              <ConsultationCard key={topic.id} topic={topic} closed />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
