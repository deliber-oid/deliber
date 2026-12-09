import { documentIntegrity, summarizeAudit } from "@/server/audit/census";
import { sha256Hex } from "@/lib/hash";
import { generateValeCode, normalizeValeCode } from "@/lib/participation-vale";
import { topicIdSchema } from "@/schemas/topic";
import { requireAdministrator } from "@/server/auth/access";
import { requireCivicPerson } from "@/server/auth/civic-identity";
import { ServiceError } from "@/server/errors";
import { getRepository } from "@/server/repositories";
import { requireParticipant } from "@/server/services/participants";
import type { Topic, VoteValue } from "@/types/domain";

export function actorName(value: string): string {
  const name = value.trim();
  if (name.length < 2 || name.length > 80) {
    throw new ServiceError("Indica el nombre de quien actúa.", 400);
  }
  return name;
}

export async function settleTopic(topic: Topic): Promise<Topic> {
  if (topic.status !== "active" || !topic.closesAt) return topic;
  const due = Date.parse(topic.closesAt);
  if (!Number.isFinite(due) || due > Date.now()) return topic;
  return sealTopic(topic, topic.closesAt, "plazo oficial");
}

export async function sealTopic(topic: Topic, closedAt: string, confirmedBy: string): Promise<Topic> {
  const repo = getRepository();
  const [ledger, dossier] = await Promise.all([repo.getAuditLedger(topic.id), repo.getTopicDossier(topic.id)]);
  let integrityCode = topic.integrityCode;
  let integrityIssuedAt = topic.integrityIssuedAt;
  if (!integrityCode && ledger && dossier) {
    integrityIssuedAt = closedAt;
    integrityCode = documentIntegrity({
      topicId: topic.id,
      issuedAt: closedAt,
      summary: summarizeAudit(ledger, dossier.statements),
      votes: ledger.votes,
    });
  }
  const closed = await repo.updateTopicStatus(topic.id, { status: "closed", closedAt });
  if (!closed) throw new ServiceError("Consulta no encontrada.", 404);
  const sealed = await repo.saveTopicCivic(topic.id, {
    integrityCode,
    integrityIssuedAt,
    frozenConclusions: topic.frozenConclusions ?? topic.technicalConclusions,
    closeRequestedBy: null,
    closeRequestedAt: null,
    closeConfirmedBy: confirmedBy,
  });
  return sealed ?? closed;
}

export async function requestOrConfirmClose(topic: Topic, actor: string): Promise<Topic> {
  if (topic.status !== "active") {
    throw new ServiceError("Solo se puede cerrar un trámite cuyo plazo está abierto.", 409);
  }
  if (!topic.closeRequestedBy) {
    const pending = await getRepository().saveTopicCivic(topic.id, {
      closeRequestedBy: actor,
      closeRequestedAt: new Date().toISOString(),
    });
    if (!pending) throw new ServiceError("Consulta no encontrada.", 404);
    return pending;
  }
  if (topic.closeRequestedBy === actor) {
    throw new ServiceError("Hace falta otra persona para confirmar el cierre.", 409);
  }
  return sealTopic(topic, new Date().toISOString(), actor);
}

export async function issueParticipationVales(topicId: string, count: number): Promise<string[]> {
  await requireAdministrator();
  if (!topicIdSchema.safeParse(topicId).success) throw new ServiceError("Consulta no válida.", 400);
  if (!Number.isInteger(count) || count < 1 || count > 50) {
    throw new ServiceError("Se pueden emitir entre 1 y 50 vales cada vez.", 400);
  }
  const topic = await getRepository().getTopic(topicId);
  if (!topic) throw new ServiceError("Consulta no encontrada.", 404);
  if (topic.status === "closed") {
    throw new ServiceError("El trámite está cerrado: ya no se emiten vales.", 409);
  }
  const codes = Array.from({ length: count }, () => generateValeCode());
  const hashes = await Promise.all(codes.map(async (code) => sha256Hex(normalizeValeCode(code))));
  await getRepository().issueVales(topicId, hashes);
  return codes;
}

export async function listParticipationVales(topicId: string) {
  await requireAdministrator();
  return getRepository().listVales(topicId);
}

export async function redeemParticipationVale(topicId: string, code: string): Promise<void> {
  if (!topicIdSchema.safeParse(topicId).success) throw new ServiceError("Consulta no encontrada.", 404);
  const normalized = normalizeValeCode(code);
  if (normalized.length < 8) throw new ServiceError("El vale no es válido.", 400);
  const topic = await getRepository().getTopic(topicId);
  if (!topic || (topic.status !== "active" && topic.status !== "closed")) {
    throw new ServiceError("Consulta no encontrada.", 404);
  }
  const open = await settleTopic(topic);
  if (open.status !== "active") {
    throw new ServiceError("El trámite está cerrado y ya no admite vales.", 409);
  }
  const participant = await requireParticipant(topicId);
  const codeHash = await sha256Hex(normalized);
  await getRepository().redeemVale({ topicId, codeHash, participantId: participant.id });
}

export async function listOwnProposals(topicId: string) {
  const person = await requireCivicPerson();
  const participant = await getRepository().findParticipant(topicId, person.subjectHash);
  if (!participant) return [];
  const dossier = await getRepository().getTopicDossier(topicId);
  return (dossier?.statements ?? [])
    .filter((statement) => statement.createdByParticipantId === participant.id)
    .map((statement) => ({
      id: statement.id,
      content: statement.content,
      status: statement.status,
      rejectionReason: statement.rejectionReason,
      pendingReason: statement.pendingRejection?.reason ?? null,
    }));
}

export async function saveRectification(topicId: string, text: string): Promise<Topic> {
  await requireAdministrator();
  const loaded = await getRepository().getTopic(topicId);
  if (!loaded) throw new ServiceError("Consulta no encontrada.", 404);
  const topic = await settleTopic(loaded);
  if (topic.status !== "active") {
    throw new ServiceError("La rectificación solo cabe mientras el trámite está activo.", 409);
  }
  const saved = await getRepository().saveTopicCivic(topicId, { memoryRectification: text.trim() });
  if (!saved) throw new ServiceError("Consulta no encontrada.", 404);
  return saved;
}

export async function saveScopeNote(topicId: string, text: string): Promise<Topic> {
  await requireAdministrator();
  const loaded = await getRepository().getTopic(topicId);
  if (!loaded) throw new ServiceError("Consulta no encontrada.", 404);
  const topic = await settleTopic(loaded);
  if (topic.status === "closed") {
    throw new ServiceError("El trámite está cerrado: la nota de alcance queda como consta.", 409);
  }
  const saved = await getRepository().saveTopicCivic(topicId, { scopeNote: text.trim() });
  if (!saved) throw new ServiceError("Consulta no encontrada.", 404);
  return saved;
}

export async function castPaperVote(input: {
  topicId: string;
  code: string;
  statementId: string;
  voteValue: VoteValue;
}): Promise<void> {
  await requireAdministrator();
  const normalized = normalizeValeCode(input.code);
  if (normalized.length < 8) throw new ServiceError("El vale no es válido.", 400);
  const topic = await getRepository().getTopic(input.topicId);
  if (!topic) throw new ServiceError("Consulta no encontrada.", 404);
  const open = await settleTopic(topic);
  if (open.status !== "active") {
    throw new ServiceError("El trámite está cerrado: la votación queda congelada.", 409);
  }
  const codeHash = await sha256Hex(normalized);
  const repo = getRepository();
  const participant = await repo.getOrCreateParticipant(input.topicId, codeHash);
  await repo.redeemVale({ topicId: input.topicId, codeHash, participantId: participant.id });
  const statement = await repo.getStatement(input.statementId);
  if (!statement || statement.topicId !== input.topicId || statement.status !== "approved") {
    throw new ServiceError("Afirmación no disponible.", 404);
  }
  await repo.upsertVote({
    statementId: statement.id,
    participantId: participant.id,
    voteValue: input.voteValue,
  });
}
