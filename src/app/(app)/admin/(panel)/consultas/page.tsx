import Link from "next/link";
import { StatusBadge } from "@/components/admin/status-badge";
import { TopicStateMachine } from "@/components/admin/topic-state-machine";
import { formatOfficialInstant } from "@/lib/format-date";
import { isLegalMemoryComplete } from "@/lib/legal-memory";
import { MIN_APPROVED_STATEMENTS } from "@/lib/topic-lifecycle";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { listAdminTopics } from "@/server/services/admin-topics";

export const dynamic = "force-dynamic";

export default async function ConsultasPage() {
  let topics;
  try {
    topics = await listAdminTopics();
  } catch (error) {
    console.error(error);
    return (
      <div className="tile px-5 py-6">
        <p className="text-sm leading-relaxed">
          No se ha podido leer el inventario. Si la base es Supabase, aplica las migraciones de supabase/migrations.
        </p>
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="min-w-0 flex-1 text-sm leading-relaxed text-muted-foreground">
          Un borrador no es visible para la ciudadanía. Activar exige la memoria completa del artículo 133.1 y al menos{" "}
          {MIN_APPROVED_STATEMENTS} afirmaciones base aprobadas. Cerrar deja el trámite en solo lectura y no se puede
          reabrir.
        </p>
        <Link href="/admin/consultas/nueva" className={cn(buttonVariants({ size: "lg" }))}>
          Nuevo expediente
        </Link>
      </div>

      <div className="tile overflow-x-auto">
        <table className="w-full min-w-[1080px] text-left text-sm">
          <thead className="border-b border-border bg-[#ececec] text-sm font-medium text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-medium">Expediente</th>
              <th className="px-4 py-3 font-medium">Norma</th>
              <th className="px-4 py-3 font-medium">Concejalía</th>
              <th className="px-4 py-3 font-medium">Inicio</th>
              <th className="px-4 py-3 font-medium">Cierre</th>
              <th className="px-4 py-3 font-medium">Estado</th>
              <th className="px-4 py-3 font-medium">Participantes</th>
              <th className="px-4 py-3 font-medium">Transición</th>
            </tr>
          </thead>
          <tbody>
            {topics.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-6 text-muted-foreground">
                  No hay expedientes. El alta crea un borrador.
                </td>
              </tr>
            ) : (
              topics.map(({ topic, participants, approvedStatements }) => (
                <tr key={topic.id} className="border-b border-border align-top last:border-0">
                  <td className="px-4 py-3 font-medium tracking-tight">
                    {topic.fileNumber || <span className="font-normal text-muted-foreground">Sin número</span>}
                  </td>
                  <td className="px-4 py-3">
                    <Link href={`/admin/topics/${topic.id}`} className="hover:underline">
                      {topic.title}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{topic.department || "Sin concejalía"}</td>
                  <td className="px-4 py-3">{formatOfficialInstant(topic.opensAt)}</td>
                  <td className="px-4 py-3">{formatOfficialInstant(topic.closesAt)}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={topic.status} />
                  </td>
                  <td className="terminal-numeric px-4 py-3">{participants}</td>
                  <td className="px-4 py-3">
                    <TopicStateMachine
                      topicId={topic.id}
                      status={topic.status}
                      approvedStatements={approvedStatements}
                      memoryReady={isLegalMemoryComplete(topic.memory)}
                    />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
