import { NextResponse } from "next/server";
import { seedStatementSchema } from "@/schemas/admin";
import { apiError, readJson } from "@/server/http";
import { removeDraftStatement, reviseSeedStatement } from "@/server/services/admin-topics";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string; statementId: string }> }
) {
  try {
    const { id, statementId } = await context.params;
    const parsed = seedStatementSchema.safeParse(await readJson(request));
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Revisa la afirmación y su eje." },
        { status: 400 },
      );
    }
    const statement = await reviseSeedStatement(id, statementId, parsed.data);
    return NextResponse.json({ ok: true, id: statement.id, legalAxis: statement.legalAxis });
  } catch (error) {
    return apiError(error);
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string; statementId: string }> }
) {
  try {
    const { id, statementId } = await context.params;
    await removeDraftStatement(id, statementId);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return apiError(error);
  }
}
