import { ServiceError } from "@/server/errors";
import type { TopicStatus } from "@/types/domain";

export function assertParticipationOpen(topic: { status: TopicStatus } | null): void {
  if (!topic || topic.status === "draft") {
    throw new ServiceError("Esta consulta no admite participación.", 409);
  }
  if (topic.status === "closed") {
    throw new ServiceError(
      "El trámite está cerrado: la votación y las nuevas propuestas quedan congeladas.",
      409
    );
  }
}
