import { NextResponse } from "next/server";
import { topicIdSchema } from "@/schemas/topic";
import { apiError } from "@/server/http";
import { ServiceError } from "@/server/errors";
import { listOwnProposals } from "@/server/services/civic";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    if (!topicIdSchema.safeParse(id).success) throw new ServiceError("Consulta no encontrada.", 404);
    const proposals = await listOwnProposals(id);
    return NextResponse.json({ proposals });
  } catch (error) {
    return apiError(error);
  }
}
