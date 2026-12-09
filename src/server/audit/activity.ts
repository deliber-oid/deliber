import { legalAxisLabel } from "@/lib/legal-axis";
import { rejectionReasonLabel } from "@/lib/rejection-reasons";
import type { LegalAxis, RejectionReason, StatementStatus } from "@/types/domain";

export type ActivityEntry = {
  at: string | null;
  title: string;
  detail: string;
};

type ActivityTopic = {
  createdAt: string;
  openedAt: string | null;
  closedAt: string | null;
};

type ActivityStatement = {
  content: string;
  status: StatementStatus;
  createdByParticipantId: string | null;
  legalAxis: LegalAxis | null;
  rejectionReason: RejectionReason | null;
  decidedAt: string | null;
};

export function buildActivityLog(topic: ActivityTopic, statements: ActivityStatement[]): ActivityEntry[] {
  const events: ActivityEntry[] = [
    {
      at: topic.createdAt,
      title: "Creación del expediente",
      detail: "Alta del trámite en el registro interno.",
    },
    {
      at: topic.openedAt,
      title: "Apertura al público",
      detail: topic.openedAt
        ? "El trámite queda abierto a la ciudadanía."
        : "No consta. El trámite no se ha abierto al público.",
    },
  ];

  for (const statement of statements) {
    if (!statement.createdByParticipantId || statement.status === "pending_moderation") continue;
    const motive =
      statement.status === "rejected"
        ? `Descarte. Motivo registrado: ${rejectionReasonLabel(statement.rejectionReason)}.`
        : `Aprobación. Eje del artículo 133.1: ${legalAxisLabel(statement.legalAxis)}.`;
    events.push({
      at: statement.decidedAt,
      title: "Intervención de moderación",
      detail: statement.decidedAt
        ? `${motive} Afirmación: ${statement.content}`
        : `${motive} La fecha de la decisión no consta. Afirmación: ${statement.content}`,
    });
  }

  events.push({
    at: topic.closedAt,
    title: "Cierre de votos",
    detail: topic.closedAt
      ? "La votación queda cerrada. No se admiten votos ni propuestas nuevas."
      : "No consta. Los votos siguen abiertos.",
  });

  const dated = events.filter((event) => event.at).sort((left, right) => left.at!.localeCompare(right.at!));
  const undated = events.filter((event) => !event.at);
  return [...dated, ...undated];
}
