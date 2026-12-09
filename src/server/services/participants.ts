import { isCitizenVisibleStatus } from "@/lib/topic-lifecycle";
import { requireCivicPerson } from "@/server/auth/civic-identity";
import { ServiceError } from "@/server/errors";
import { getRepository } from "@/server/repositories";
import type { Participant, Topic } from "@/types/domain";

export async function requireTopic(topicId: string): Promise<Topic> {
  const topic = await getRepository().getTopic(topicId);
  if (!topic || !isCitizenVisibleStatus(topic.status)) {
    throw new ServiceError("Consulta no encontrada.", 404);
  }
  return topic;
}

export async function requireParticipant(topicId: string): Promise<Participant> {
  const person = await requireCivicPerson();
  return getRepository().getOrCreateParticipant(topicId, person.subjectHash);
}
