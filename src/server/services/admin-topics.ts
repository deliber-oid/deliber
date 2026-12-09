import {
  civicBriefingSchema,
  legalMemorySchema,
  seedStatementSchema,
  statementAnalysisSchema,
  type ModerationInput,
  type TopicMetadataInput,
} from "@/schemas/admin";
import { topicIdSchema } from "@/schemas/topic";
import { isLegalMemoryComplete } from "@/lib/legal-memory";
import { requireOfficerLabel } from "@/server/auth/civic-identity";
import { sealTopic, settleTopic } from "@/server/services/civic";
import { madridDateFromIso, wallTimeToIso } from "@/lib/official-calendar";
import { requireAdministrator } from "@/server/auth/access";
import { ServiceError } from "@/server/errors";
import { MIN_APPROVED_STATEMENTS } from "@/lib/topic-lifecycle";
import { getRepository } from "@/server/repositories";
import type { AdminTopicSummary, LegalAxis, Topic, TopicDossier, TopicMetadata } from "@/types/domain";

function materializeMetadata(input: TopicMetadataInput): TopicMetadata {
  const opensAt = wallTimeToIso(input.opensAt);
  const closesAt = wallTimeToIso(input.closesAt);
  if (!opensAt || !closesAt) {
    throw new ServiceError("Indica una fecha y hora válidas de apertura y de cierre, en horario de Madrid.", 400);
  }
  if (closesAt < opensAt) {
    throw new ServiceError("El cierre oficial no puede ser anterior a la apertura.", 400);
  }
  return {
    fileNumber: input.fileNumber,
    department: input.department,
    title: input.title,
    description: input.description,
    resolutionUrl: input.resolutionUrl,
    briefing: { ...input.briefing },
    opensAt,
    closesAt,
    startsOn: madridDateFromIso(opensAt),
    endsOn: madridDateFromIso(closesAt),
  };
}

export async function listInstitutionalTopics(): Promise<Topic[]> {
  await requireAdministrator();
  return getRepository().listInstitutionalTopics();
}

export async function listAdminTopics(): Promise<AdminTopicSummary[]> {
  await requireAdministrator();
  const rows = await getRepository().listAdminTopics();
  return Promise.all(
    rows.map(async (row) => {
      if (row.topic.status !== "active") return row;
      return { ...row, topic: await settleTopic(row.topic) };
    }),
  );
}

export async function createDraftTopic(input: TopicMetadataInput): Promise<Topic> {
  await requireAdministrator();
  return getRepository().createTopic(materializeMetadata(input));
}

export async function updateTopicMetadata(id: string, input: TopicMetadataInput): Promise<Topic> {
  await requireAdministrator();
  if (!topicIdSchema.safeParse(id).success) {
    throw new ServiceError("Consulta no válida.", 400);
  }
  const updated = await getRepository().updateTopic(id, materializeMetadata(input));
  if (!updated) throw new ServiceError("Consulta no encontrada.", 404);
  return updated;
}

export async function saveLegalMemory(id: string, input: unknown): Promise<Topic> {
  await requireAdministrator();
  if (!topicIdSchema.safeParse(id).success) {
    throw new ServiceError("Consulta no válida.", 400);
  }
  const parsed = legalMemorySchema.safeParse(input);
  if (!parsed.success) {
    throw new ServiceError(parsed.error.issues[0]?.message ?? "Revisa la memoria del artículo 133.1.", 400);
  }
  const repo = getRepository();
  const loaded = await repo.getTopic(id);
  if (!loaded) throw new ServiceError("Consulta no encontrada.", 404);
  const topic = await settleTopic(loaded);
  if (topic.status !== "draft") {
    throw new ServiceError(
      "La memoria queda congelada al activar el trámite. Si hay que corregir algo, se añade una rectificación.",
      409,
    );
  }
  const updated = await repo.updateLegalMemory(id, parsed.data);
  if (!updated) throw new ServiceError("Consulta no encontrada.", 404);
  return updated;
}

export async function addSeedStatement(topicId: string, input: unknown) {
  await requireAdministrator();
  if (!topicIdSchema.safeParse(topicId).success) {
    throw new ServiceError("Consulta no válida.", 400);
  }
  const parsed = seedStatementSchema.safeParse(input);
  if (!parsed.success) {
    throw new ServiceError(parsed.error.issues[0]?.message ?? "Revisa la afirmación semilla.", 400);
  }
  const repo = getRepository();
  const topic = await repo.getTopic(topicId);
  if (!topic) throw new ServiceError("Consulta no encontrada.", 404);
  if (topic.status === "closed") {
    throw new ServiceError("El trámite está cerrado: no se añaden afirmaciones a la mesa de votación.", 409);
  }
  const statement = await repo.createApprovedStatement({
    topicId,
    content: parsed.data.content,
    legalAxis: parsed.data.legalAxis,
    context: parsed.data.context,
    pointsFor: parsed.data.pointsFor,
    pointsAgainst: parsed.data.pointsAgainst,
  });
  if (!statement || statement.status !== "approved" || !statement.legalAxis) {
    throw new ServiceError("No se ha podido publicar la afirmación semilla.", 500);
  }
  return statement;
}

export async function removeDraftStatement(topicId: string, statementId: string) {
  await requireAdministrator();
  if (!topicIdSchema.safeParse(topicId).success || !topicIdSchema.safeParse(statementId).success) {
    throw new ServiceError("Identificador no válido.", 400);
  }
  const repo = getRepository();
  const topic = await repo.getTopic(topicId);
  if (!topic) throw new ServiceError("Consulta no encontrada.", 404);
  if (topic.status !== "draft") {
    throw new ServiceError("La edición y el borrado solo están disponibles mientras el expediente está en borrador.", 409);
  }
  const statement = await repo.getStatement(statementId);
  if (!statement || statement.topicId !== topicId) {
    throw new ServiceError("Afirmación no encontrada.", 404);
  }
  if (statement.createdByParticipantId) {
    throw new ServiceError("Las propuestas ciudadanas se moderan en la bandeja. No se borran.", 409);
  }
  const removed = await repo.deleteUnvotedStatement(topicId, statementId);
  if (!removed) {
    throw new ServiceError(
      "No se puede borrar: esta afirmación ya tiene votos registrados y el recuento dejaría de ser coherente.",
      409,
    );
  }
}

export async function reviseSeedStatement(topicId: string, statementId: string, input: unknown) {
  await requireAdministrator();
  if (!topicIdSchema.safeParse(topicId).success || !topicIdSchema.safeParse(statementId).success) {
    throw new ServiceError("Identificador no válido.", 400);
  }
  const parsed = seedStatementSchema.safeParse(input);
  if (!parsed.success) {
    throw new ServiceError(parsed.error.issues[0]?.message ?? "Revisa la afirmación y su eje.", 400);
  }
  const repo = getRepository();
  const topic = await repo.getTopic(topicId);
  if (!topic) throw new ServiceError("Consulta no encontrada.", 404);
  if (topic.status !== "draft") {
    throw new ServiceError("La edición y el borrado solo están disponibles mientras el expediente está en borrador.", 409);
  }
  const statement = await repo.getStatement(statementId);
  if (!statement || statement.topicId !== topicId) {
    throw new ServiceError("Afirmación no encontrada.", 404);
  }
  if (statement.createdByParticipantId) {
    throw new ServiceError("Las propuestas ciudadanas se corrigen en la bandeja de moderación.", 409);
  }
  const updated = await repo.updateSeedStatement(topicId, statementId, {
    content: parsed.data.content,
    legalAxis: parsed.data.legalAxis,
    context: parsed.data.context,
    pointsFor: parsed.data.pointsFor,
    pointsAgainst: parsed.data.pointsAgainst,
  });
  if (!updated) throw new ServiceError("No se ha podido guardar la afirmación.", 409);
  return updated;
}

export async function saveCivicBriefing(id: string, input: unknown): Promise<Topic> {
  await requireAdministrator();
  if (!topicIdSchema.safeParse(id).success) {
    throw new ServiceError("Consulta no válida.", 400);
  }
  const parsed = civicBriefingSchema.safeParse(input);
  if (!parsed.success) {
    throw new ServiceError(parsed.error.issues[0]?.message ?? "Revisa la ficha ciudadana.", 400);
  }
  const repo = getRepository();
  const topic = await repo.getTopic(id);
  if (!topic) throw new ServiceError("Consulta no encontrada.", 404);
  if (topic.status === "closed") {
    throw new ServiceError("El trámite está cerrado: la ficha ciudadana ya no se modifica.", 409);
  }
  const updated = await repo.updateCivicBriefing(id, parsed.data);
  if (!updated) throw new ServiceError("Consulta no encontrada.", 404);
  return updated;
}

export async function saveStatementAnalysis(topicId: string, statementId: string, input: unknown) {
  await requireAdministrator();
  if (!topicIdSchema.safeParse(topicId).success || !topicIdSchema.safeParse(statementId).success) {
    throw new ServiceError("Identificador no válido.", 400);
  }
  const parsed = statementAnalysisSchema.safeParse(input);
  if (!parsed.success) {
    throw new ServiceError(parsed.error.issues[0]?.message ?? "Revisa los puntos a favor y en contra.", 400);
  }
  const repo = getRepository();
  const topic = await repo.getTopic(topicId);
  if (!topic) throw new ServiceError("Consulta no encontrada.", 404);
  if (topic.status === "closed") {
    throw new ServiceError("El trámite está cerrado: el análisis de las medidas ya no se modifica.", 409);
  }
  const statement = await repo.getStatement(statementId);
  if (!statement || statement.topicId !== topicId) {
    throw new ServiceError("Afirmación no encontrada.", 404);
  }
  const updated = await repo.updateStatementAnalysis(topicId, statementId, parsed.data);
  if (!updated) throw new ServiceError("No se ha podido guardar el análisis.", 409);
  return updated;
}

export async function changeTopicStatus(id: string, status: "active" | "closed"): Promise<Topic> {
  await requireAdministrator();
  if (!topicIdSchema.safeParse(id).success) {
    throw new ServiceError("Consulta no válida.", 400);
  }
  const repo = getRepository();
  const topic = await repo.getTopic(id);
  if (!topic) throw new ServiceError("Consulta no encontrada.", 404);
  if (topic.status === status) return topic;

  if (status === "active") {
    if (topic.status !== "draft") {
      throw new ServiceError("Un trámite cerrado no se puede volver a publicar.", 409);
    }
    const approved = await repo.countApprovedStatements(id);
    const gaps: string[] = [];
    if (!isLegalMemoryComplete(topic.memory)) {
      gaps.push("la memoria del artículo 133.1 tiene apartados sin redactar");
    }
    if (approved < MIN_APPROVED_STATEMENTS) {
      gaps.push(`hacen falta al menos ${MIN_APPROVED_STATEMENTS} afirmaciones aprobadas (ahora hay ${approved})`);
    }
    if (gaps.length > 0) {
      throw new ServiceError(`No se puede activar: ${gaps.join("; ")}.`, 409);
    }
    const updated = await repo.updateTopicStatus(id, {
      status: "active",
      openedAt: topic.openedAt ?? new Date().toISOString(),
    });
    if (!updated) throw new ServiceError("Consulta no encontrada.", 404);
    return updated;
  }

  const settled = await settleTopic(topic);
  if (settled.status === "closed") return settled;
  return sealTopic(settled, new Date().toISOString(), await requireOfficerLabel());
}

export async function getInstitutionalDossier(topicId: string): Promise<TopicDossier | null> {
  await requireAdministrator();
  const dossier = await getRepository().getTopicDossier(topicId);
  if (!dossier || dossier.topic.status !== "active") return dossier;
  return { ...dossier, topic: await settleTopic(dossier.topic) };
}

export async function moderateCitizenProposal(topicId: string, statementId: string, decision: ModerationInput) {
  await requireAdministrator();
  if (!topicIdSchema.safeParse(topicId).success || !topicIdSchema.safeParse(statementId).success) {
    throw new ServiceError("Identificador no válido.", 400);
  }
  const repo = getRepository();
  const statement = await repo.getStatement(statementId);
  if (!statement || statement.topicId !== topicId) {
    throw new ServiceError("Propuesta no encontrada.", 404);
  }
  if (!statement.createdByParticipantId) {
    throw new ServiceError("Las afirmaciones semilla no pasan por la bandeja de moderación.", 409);
  }
  if (statement.status !== "pending_moderation") {
    throw new ServiceError("Esta propuesta ya está moderada y no vuelve a cambiar de estado.", 409);
  }
  const updated = await repo.moderateStatement(topicId, statementId, decision);
  if (updated) await repo.markDecision(topicId, statementId, await requireOfficerLabel());
  if (!updated) throw new ServiceError("No se ha podido moderar la propuesta.", 409);
  if (decision.decision === "approve" && (updated.status !== "approved" || !updated.legalAxis)) {
    throw new ServiceError("La propuesta no ha quedado lista para la votación.", 500);
  }
  if (decision.decision === "reject" && (updated.status !== "rejected" || !updated.rejectionReason)) {
    throw new ServiceError("La propuesta no ha quedado descartada.", 500);
  }
  return updated;
}

export async function assignStatementAxis(topicId: string, statementId: string, legalAxis: LegalAxis | null) {
  await requireAdministrator();
  if (!legalAxis) throw new ServiceError("Asigna un eje del artículo 133.1.", 400);
  const repo = getRepository();
  const statement = await repo.getStatement(statementId);
  if (!statement || statement.topicId !== topicId) return null;
  if (statement.status === "rejected") {
    throw new ServiceError("Una propuesta rechazada no vuelve al cuestionario.", 409);
  }
  return repo.setStatementLegalAxis(topicId, statementId, legalAxis);
}
