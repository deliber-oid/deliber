import { NextResponse } from "next/server";
import { topicIdSchema } from "@/schemas/topic";
import { apiError } from "@/server/http";
import { uploadTopicDocument } from "@/server/services/documents";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    if (!topicIdSchema.safeParse(id).success) {
      return NextResponse.json({ error: "Consulta no válida." }, { status: 400 });
    }
    const form = await request.formData();
    const title = String(form.get("title") ?? "");
    const file = form.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Adjunta un archivo." }, { status: 400 });
    }
    const document = await uploadTopicDocument(id, title, file);
    return NextResponse.json({ id: document.id }, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
