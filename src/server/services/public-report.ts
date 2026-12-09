import { summarizeAudit } from "@/server/audit/census";
import { loadTopicAnalytics } from "@/server/analytics/client";
import { assembleReport } from "@/server/reports/assemble";
import { renderReportPdf } from "@/server/reports/render-pdf";
import { getRepository } from "@/server/repositories";
import { getVisibleTopic } from "@/server/services/topics";

export async function renderClosedPublicReport(topicId: string): Promise<Uint8Array | null> {
  const topic = await getVisibleTopic(topicId);
  if (!topic || topic.status !== "closed") return null;
  const [dossier, ledger, profile] = await Promise.all([
    getRepository().getTopicDossier(topicId),
    getRepository().getAuditLedger(topicId),
    getRepository().readInstitutionProfile(),
  ]);
  if (!dossier || !ledger) return null;
  const analytics = await loadTopicAnalytics(topicId);
  return renderReportPdf(
    assembleReport(dossier, analytics, summarizeAudit(ledger, dossier.statements), profile.officialName, ledger),
  );
}
