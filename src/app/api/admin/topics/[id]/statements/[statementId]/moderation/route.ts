import { NextResponse } from "next/server";
import { moderationSchema } from "@/schemas/admin";
import { topicIdSchema } from "@/schemas/topic";
import { moderateCitizenProposal } from "@/server/services/admin-topics";
import { apiError, readJson } from "@/server/http";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string; statementId: string }> }
) {
  try {
    const { id, statementId } = await context.params;
    if (!topicIdSchema.safeParse(id).success || !topicIdSchema.safeParse(statementId).success) {
      return NextResponse.json({ error: "Identificador no válido." }, { status: 400 });
    }
    const parsed = moderationSchema.safeParse(await readJson(request));
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "La moderación no es válida." },
        { status: 400 }
      );
    }
    const statement = await moderateCitizenProposal(id, statementId, parsed.data);
    return NextResponse.json({ id: statement.id, status: statement.status, legalAxis: statement.legalAxis });
  } catch (error) {
    return apiError(error);
  }
}
