import { NextResponse } from "next/server";
import { topicIdSchema } from "@/schemas/topic";
import { apiError, readJson } from "@/server/http";
import { saveStatementNote } from "@/server/services/analytical-notes";

export const dynamic = "force-dynamic";

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string; statementId: string }> },
) {
  try {
    const { id, statementId } = await context.params;
    if (!topicIdSchema.safeParse(id).success || !topicIdSchema.safeParse(statementId).success) {
      return NextResponse.json({ error: "Identificador no válido." }, { status: 400 });
    }
    const body = (await readJson(request)) as { note?: unknown };
    const statement = await saveStatementNote(id, statementId, body?.note);
    return NextResponse.json({ id: statement.id });
  } catch (error) {
    return apiError(error);
  }
}
