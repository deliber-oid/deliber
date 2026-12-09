import { NextResponse } from "next/server";
import { topicIdSchema } from "@/schemas/topic";
import { apiError } from "@/server/http";
import { ServiceError } from "@/server/errors";
import { listOwnVotes } from "@/server/services/votes";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    if (!topicIdSchema.safeParse(id).success) throw new ServiceError("Consulta no encontrada.", 404);
    const votes = await listOwnVotes(id);
    return NextResponse.json({ votes });
  } catch (error) {
    return apiError(error);
  }
}
