import { NextResponse } from "next/server";
import { topicMetadataSchema } from "@/schemas/admin";
import { topicIdSchema } from "@/schemas/topic";
import { updateTopicMetadata } from "@/server/services/admin-topics";
import { apiError, readJson } from "@/server/http";
import { readExpedienteById } from "@/server/services/municipality";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const expediente = await readExpedienteById(id);
    if (!expediente) return NextResponse.json({ error: "Consulta no encontrada." }, { status: 404 });
    return NextResponse.json(expediente);
  } catch (error) {
    return apiError(error);
  }
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    if (!topicIdSchema.safeParse(id).success) {
      return NextResponse.json({ error: "Consulta no válida." }, { status: 400 });
    }
    const parsed = topicMetadataSchema.safeParse(await readJson(request));
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Revisa los datos del expediente." },
        { status: 400 }
      );
    }
    const topic = await updateTopicMetadata(id, parsed.data);
    return NextResponse.json({ id: topic.id });
  } catch (error) {
    return apiError(error);
  }
}
