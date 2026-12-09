import { NextResponse } from "next/server";
import { proposeStatementSchema } from "@/schemas/statement";
import { ServiceError } from "@/server/errors";
import { readDissociatedJson } from "@/server/auth/dissociation";
import { apiError } from "@/server/http";
import { proposeStatement } from "@/server/services/proposals";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const parsed = proposeStatementSchema.safeParse(await readDissociatedJson(request));
    if (!parsed.success) {
      const message = parsed.error.issues[0]?.message ?? "Datos no válidos.";
      throw new ServiceError(message, 400);
    }
    const statement = await proposeStatement(parsed.data);
    return NextResponse.json({ ok: true, statement });
  } catch (error) {
    return apiError(error);
  }
}
