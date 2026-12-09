import { topicIdSchema } from "@/schemas/topic";
import { requireAdministrator } from "@/server/auth/access";
import { ServiceError } from "@/server/errors";
import { getRepository } from "@/server/repositories";
import { summarizeAudit, type AuditLedger, type AuditSummary } from "@/server/audit/census";
import type { StatementStatus } from "@/types/domain";

export async function loadAuditLedger(topicId: string): Promise<AuditLedger> {
  await requireAdministrator();
  if (!topicIdSchema.safeParse(topicId).success) {
    throw new ServiceError("Consulta no válida.", 400);
  }
  const ledger = await getRepository().getAuditLedger(topicId);
  if (!ledger) throw new ServiceError("Consulta no encontrada.", 404);
  return ledger;
}

export async function readAuditSummary(
  topicId: string,
  statements: { status: StatementStatus }[],
): Promise<AuditSummary> {
  const ledger = await loadAuditLedger(topicId);
  return summarizeAudit(ledger, statements);
}
