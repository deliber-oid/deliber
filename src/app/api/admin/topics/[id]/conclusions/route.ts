import { NextResponse } from "next/server";
import { topicIdSchema } from "@/schemas/topic";
import { apiError, readJson } from "@/server/http";
import { saveTechnicalConclusions } from "@/server/services/analytical-notes";

export const dynamic = "force-dynamic";

export async function PUT(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    if (!topicIdSchema.safeParse(id).success) {
      return NextResponse.json({ error: "Consulta no válida." }, { status: 400 });
    }
    const body = (await readJson(request)) as { text?: unknown };
    const topic = await saveTechnicalConclusions(id, body?.text);
    return NextResponse.json({ id: topic.id });
  } catch (error) {
    return apiError(error);
  }
}
