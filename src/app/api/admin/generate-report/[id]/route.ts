import { NextResponse } from "next/server";
import { loadTopicAnalytics } from "@/server/analytics/client";
import { summarizeAudit } from "@/server/audit/census";
import { apiError } from "@/server/http";
import { assembleReport } from "@/server/reports/assemble";
import { renderReportPdf } from "@/server/reports/render-pdf";
import { getInstitutionalDossier } from "@/server/services/admin-topics";
import { loadAuditLedger } from "@/server/services/audit";
import { readInstitutionProfile } from "@/server/services/municipality";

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

export async function POST(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const dossier = await getInstitutionalDossier(id);
    if (!dossier) return NextResponse.json({ error: "Consulta no encontrada." }, { status: 404 });

    const analytics = await loadTopicAnalytics(id);
    const ledger = await loadAuditLedger(id);
    const institution = await readInstitutionProfile();
    const pdf = await renderReportPdf(
      assembleReport(
        dossier,
        analytics,
        summarizeAudit(ledger, dossier.statements),
        institution.officialName,
        ledger,
      )
    );
    const filename = `informe-consulta-previa-${fileSlug(dossier.topic.title)}.pdf`;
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
