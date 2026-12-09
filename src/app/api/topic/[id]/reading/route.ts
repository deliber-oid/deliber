import { NextResponse } from "next/server";
import { topicIdSchema } from "@/schemas/topic";
import { apiError } from "@/server/http";
import { ServiceError } from "@/server/errors";
import { acceptBriefing } from "@/server/services/briefing";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    if (!topicIdSchema.safeParse(id).success) {
      throw new ServiceError("Consulta no encontrada.", 404);
    }
    await acceptBriefing(id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return apiError(error);
  }
}
