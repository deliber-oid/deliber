import { NextResponse } from "next/server";
import { topicStatusChangeSchema } from "@/schemas/admin";
import { topicIdSchema } from "@/schemas/topic";
import { changeTopicStatus } from "@/server/services/admin-topics";
import { apiError, readJson } from "@/server/http";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    if (!topicIdSchema.safeParse(id).success) {
      return NextResponse.json({ error: "Consulta no válida." }, { status: 400 });
    }
    const parsed = topicStatusChangeSchema.safeParse(await readJson(request));
    if (!parsed.success) {
      return NextResponse.json({ error: "Estado no válido." }, { status: 400 });
    }
    const topic = await changeTopicStatus(id, parsed.data.status);
    return NextResponse.json({
      id: topic.id,
      status: topic.status,
      closeRequestedBy: topic.closeRequestedBy,
    });
  } catch (error) {
    return apiError(error);
  }
}
