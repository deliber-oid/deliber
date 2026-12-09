import { analystNoteSchema, technicalConclusionsSchema } from "@/schemas/admin";
import { topicIdSchema } from "@/schemas/topic";
import { requireAdministrator } from "@/server/auth/access";
import { ServiceError } from "@/server/errors";
import { getRepository } from "@/server/repositories";
import { settleTopic } from "@/server/services/civic";
import type { Statement, Topic } from "@/types/domain";

export async function saveTechnicalConclusions(id: string, text: unknown): Promise<Topic> {
  await requireAdministrator();
  if (!topicIdSchema.safeParse(id).success) throw new ServiceError("Consulta no válida.", 400);
  const parsed = technicalConclusionsSchema.safeParse({ text });
  if (!parsed.success) {
    throw new ServiceError(parsed.error.issues[0]?.message ?? "Revisa las conclusiones.", 400);
  }
  const repo = getRepository();
  const loaded = await repo.getTopic(id);
  if (!loaded) throw new ServiceError("Consulta no encontrada.", 404);
  const topic = await settleTopic(loaded);
  if (topic.status === "closed") {
    const updated = await repo.saveTopicCivic(id, {
      conclusionsAddenda: [...topic.conclusionsAddenda, { at: new Date().toISOString(), text: parsed.data.text }],
    });
    if (!updated) throw new ServiceError("Consulta no encontrada.", 404);
    return updated;
  }
  const updated = await repo.saveTechnicalConclusions(id, parsed.data.text);
  if (!updated) throw new ServiceError("Consulta no encontrada.", 404);
  return updated;
}

export async function saveStatementNote(
  topicId: string,
  statementId: string,
  note: unknown,
): Promise<Statement> {
  await requireAdministrator();
  if (!topicIdSchema.safeParse(topicId).success || !topicIdSchema.safeParse(statementId).success) {
    throw new ServiceError("Identificador no válido.", 400);
  }
  const parsed = analystNoteSchema.safeParse({ note });
  if (!parsed.success) {
    throw new ServiceError(parsed.error.issues[0]?.message ?? "Revisa la valoración.", 400);
  }
  const statement = await getRepository().saveStatementNote(topicId, statementId, parsed.data.note);
  if (!statement) throw new ServiceError("Afirmación no encontrada.", 404);
  return statement;
}
