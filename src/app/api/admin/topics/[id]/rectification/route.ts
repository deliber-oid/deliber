import { NextResponse } from "next/server";
import { rectificationSchema } from "@/schemas/admin";
import { topicIdSchema } from "@/schemas/topic";
import { apiError, readJson } from "@/server/http";
import { saveRectification } from "@/server/services/civic";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function PUT(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    if (!topicIdSchema.safeParse(id).success) {
      return NextResponse.json({ error: "Consulta no válida." }, { status: 400 });
    }
    const parsed = rectificationSchema.safeParse(await readJson(request));
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Revisa la rectificación." }, { status: 400 });
    }
    await saveRectification(id, parsed.data.text);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return apiError(error);
  }
}
