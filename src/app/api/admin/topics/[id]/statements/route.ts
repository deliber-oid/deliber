import { NextResponse } from "next/server";
import { seedStatementSchema } from "@/schemas/admin";
import { topicIdSchema } from "@/schemas/topic";
import { addSeedStatement } from "@/server/services/admin-topics";
import { apiError, readJson } from "@/server/http";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    if (!topicIdSchema.safeParse(id).success) {
      return NextResponse.json({ error: "Consulta no válida." }, { status: 400 });
    }
    const body = await readJson(request);
    const parsed = seedStatementSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Revisa la afirmación semilla." },
        { status: 400 }
      );
    }
    const statement = await addSeedStatement(id, parsed.data);
    return NextResponse.json({ id: statement.id }, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
