import { NextResponse } from "next/server";
import { topicIdSchema } from "@/schemas/topic";
import { ServiceError } from "@/server/errors";
import { apiError } from "@/server/http";
import { readProvisionalConsensus } from "@/server/services/consensus";
import { getVisibleTopic } from "@/server/services/topics";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    if (!topicIdSchema.safeParse(id).success) {
      throw new ServiceError("Consulta no encontrada.", 404);
    }
    const topic = await getVisibleTopic(id);
    if (!topic) throw new ServiceError("Consulta no encontrada.", 404);
    const payload = await readProvisionalConsensus(id);
    return NextResponse.json(payload);
  } catch (error) {
    return apiError(error);
  }
}
