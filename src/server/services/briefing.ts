import { cookies } from "next/headers";
import { hasReadingAck, readingAckCookie, sessionCookieOptions, signReadingAck } from "@/lib/session";
import { requireCitizenSession } from "@/server/auth/access";
import { ServiceError } from "@/server/errors";
import { getVisibleTopic } from "@/server/services/topics";

export async function hasAcceptedBriefing(topicId: string): Promise<boolean> {
  const { sessionId } = await requireCitizenSession();
  const token = (await cookies()).get(readingAckCookie(topicId))?.value;
  if (!token) return false;
  return hasReadingAck(token, sessionId, topicId);
}

export async function assertReadingAccepted(topicId: string): Promise<void> {
  if (!(await hasAcceptedBriefing(topicId))) {
    throw new ServiceError("Antes de votar hay que leer la memoria del trámite.", 409);
  }
}

export async function acceptBriefing(topicId: string): Promise<void> {
  const topic = await getVisibleTopic(topicId);
  if (!topic) throw new ServiceError("Consulta no encontrada.", 404);
  if (topic.status === "closed") {
    throw new ServiceError("El trámite está cerrado y ya no se abre la mesa de votación.", 409);
  }
  const { sessionId } = await requireCitizenSession();
  const token = await signReadingAck(sessionId, topicId);
  (await cookies()).set(readingAckCookie(topicId), token, sessionCookieOptions());
}
