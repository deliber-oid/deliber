import type { ProposeStatementInput } from "@/schemas/statement";
import { assertNoPersonalIdentity } from "@/server/auth/dissociation";
import { ServiceError } from "@/server/errors";
import { assertParticipationOpen } from "@/server/participation-guard";
import { getRepository } from "@/server/repositories";
import { assertReadingAccepted } from "@/server/services/briefing";
import { settleTopic } from "@/server/services/civic";
import { requireParticipant, requireTopic } from "@/server/services/participants";
import type { ProposeStatementResponse } from "@/types/api";

export async function proposeStatement(
  input: ProposeStatementInput
): Promise<ProposeStatementResponse["statement"]> {
  assertNoPersonalIdentity(input);
  const topic = await settleTopic(await requireTopic(input.topic_id));
  assertParticipationOpen(topic);
  await assertReadingAccepted(topic.id);

  const participant = await requireParticipant(topic.id);
  const statement = await getRepository().createPendingStatement({
    topicId: topic.id,
    content: input.content,
    participantId: participant.id,
  });

  if (
    statement.status !== "pending_moderation" ||
    statement.legalAxis !== null ||
    statement.createdByParticipantId !== participant.id
  ) {
    throw new ServiceError("No se ha podido enviar la perspectiva.", 500);
  }

  return { id: statement.id, status: statement.status };
}
