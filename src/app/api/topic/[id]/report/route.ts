import { NextResponse } from "next/server";
import { topicIdSchema } from "@/schemas/topic";
import { apiError } from "@/server/http";
import { ServiceError } from "@/server/errors";
import { getVisibleTopic } from "@/server/services/topics";
import { renderClosedPublicReport } from "@/server/services/public-report";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function fileSlug(title: string): string {
  const slug = title
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
  return slug || "consulta";
}

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    if (!topicIdSchema.safeParse(id).success) {
      throw new ServiceError("Consulta no encontrada.", 404);
    }
    const topic = await getVisibleTopic(id);
    if (!topic || topic.status !== "closed") {
      throw new ServiceError("El informe se descarga cuando el trámite está cerrado.", 404);
    }
    const pdf = await renderClosedPublicReport(id);
    if (!pdf) throw new ServiceError("Consulta no encontrada.", 404);
    const filename = `informe-consulta-previa-${fileSlug(topic.title)}.pdf`;
    return new NextResponse(Buffer.from(pdf), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    return apiError(error);
  }
}
