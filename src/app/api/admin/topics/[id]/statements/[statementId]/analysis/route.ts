import { NextResponse } from "next/server";
import { statementAnalysisSchema } from "@/schemas/admin";
import { apiError, readJson } from "@/server/http";
import { saveStatementAnalysis } from "@/server/services/admin-topics";

export const dynamic = "force-dynamic";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string; statementId: string }> },
) {
  try {
    const { id, statementId } = await context.params;
    const parsed = statementAnalysisSchema.safeParse(await readJson(request));
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Revisa los puntos a favor y en contra." },
        { status: 400 },
      );
    }
    const statement = await saveStatementAnalysis(id, statementId, parsed.data);
    return NextResponse.json({ id: statement.id });
  } catch (error) {
    return apiError(error);
  }
}
