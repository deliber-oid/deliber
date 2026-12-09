import { NextResponse } from "next/server";
import { topicIdSchema } from "@/schemas/topic";
import { ServiceError } from "@/server/errors";
import { apiError } from "@/server/http";
import { getNextStatement } from "@/server/services/votes";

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
    const payload = await getNextStatement(id);
    return NextResponse.json(payload);
  } catch (error) {
    return apiError(error);
  }
}
