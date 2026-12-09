import { NextResponse } from "next/server";
import { topicIdSchema } from "@/schemas/topic";
import { openDataFilename, renderAuditCsv } from "@/server/audit/census";
import { requireAdministrator } from "@/server/auth/access";
import { ServiceError } from "@/server/errors";
import { apiError } from "@/server/http";
import { getRepository } from "@/server/repositories";
import { loadAuditLedger } from "@/server/services/audit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";


type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  try {
    await requireAdministrator();
    const { id } = await context.params;
    if (!topicIdSchema.safeParse(id).success) {
      throw new ServiceError("Consulta no encontrada.", 404);
    }
    const topic = await getRepository().getTopic(id);
    if (!topic) throw new ServiceError("Consulta no encontrada.", 404);
    const ledger = await loadAuditLedger(id);
    const csv = renderAuditCsv(ledger.votes);
    const filename = openDataFilename(topic.fileNumber, topic.title);
    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    return apiError(error);
  }
}
