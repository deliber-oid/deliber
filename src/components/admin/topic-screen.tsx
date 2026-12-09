import Link from "next/link";
import { notFound } from "next/navigation";
import { AuditPanel } from "@/components/admin/audit-panel";
import { ConclusionsForm } from "@/components/admin/conclusions-form";
import type { ConsensusItem } from "@/components/admin/consensus-board";
import { ConsensusBoard } from "@/components/admin/consensus-board";
import { DownloadReportButton } from "@/components/admin/download-report-button";
import { GroupsPanel } from "@/components/admin/groups-panel";
import { ReportPreview } from "@/components/admin/report-preview";
import { DocumentationDesk } from "@/components/admin/documentation-desk";
import { ExpedienteEditor } from "@/components/admin/expediente-dialog";
import { PageBarActions } from "@/components/layout/page-bar";

export type TopicSection =
  | "resumen"
  | "memoria"
  | "documentacion"
  | "semilla"
  | "moderacion"
  | "mapa"
  | "consensos"
  | "auditoria"
  | "informe";
import { LifecycleControls } from "@/components/admin/lifecycle-controls";
import { MemoryForm } from "@/components/admin/memory-form";
import { MetricStrip } from "@/components/admin/metric-strip";
import { ModerationInbox } from "@/components/admin/moderation-inbox";
import { ScopeNoteForm } from "@/components/admin/scope-note-form";
import { SeedStatements } from "@/components/admin/seed-statements";
import { StatusBadge } from "@/components/admin/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { expedienteHref } from "@/lib/admin-nav";
import { buildClusterProfiles, clusterColor } from "@/lib/cluster-profiles";
import { uncoveredLegalAxes } from "@/lib/legal-axis";
import { sampleAllowsClustering, insufficientSampleMessage } from "@/lib/sample-threshold";
import { isLegalMemoryComplete, missingMemorySections } from "@/lib/legal-memory";
import { cn } from "@/lib/utils";
import { formatLongDate, formatOfficialInstant } from "@/lib/format-date";
import { isoToWallTime } from "@/lib/official-calendar";
import { questionnaireCompletion } from "@/lib/participation";
import type { ClusterSupport } from "@/schemas/analytics";
import { loadTopicAnalytics, type AnalyticsResult } from "@/server/analytics/client";
import { assembleReport } from "@/server/reports/assemble";
import { getInstitutionalDossier } from "@/server/services/admin-topics";
import { listTopicDocuments } from "@/server/services/documents";
import { loadAuditLedger, readAuditSummary } from "@/server/services/audit";
import { readInstitutionProfile } from "@/server/services/municipality";
import type { AuditSummary } from "@/server/audit/census";
import type { Statement, TopicDossier } from "@/types/domain";

function rowsFrom(
  items: { statement_id: string; content: string; support_by_cluster: ClusterSupport[] }[],
  notes: Map<string, string>,
  hint: string,
): ConsensusItem[] {
  return items.map((item) => ({
    id: item.statement_id,
    content: item.content,
    note: notes.get(item.statement_id) ?? "",
    hint,
    groups: item.support_by_cluster.map((group) => ({
      clusterId: group.cluster_id,
      agreeRatio: group.agree_ratio,
      color: clusterColor(group.cluster_id),
    })),
  }));
}

export async function AdminTopicScreen({ id, section }: { id: string; section: TopicSection }) {
  let dossier;
  try {
    dossier = await getInstitutionalDossier(id);
  } catch (error) {
    console.error(error);
    return (
      <div className="tile px-5 py-6">
        <h1 className="text-2xl font-semibold tracking-tight">Expediente no disponible</h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          No se ha podido leer la consulta. Si la base es Supabase, aplica las migraciones de supabase/migrations, incluida la 014.
        </p>
      </div>
    );
  }
  if (!dossier) notFound();

  let documents: Awaited<ReturnType<typeof listTopicDocuments>> = [];
  try {
    documents = await listTopicDocuments(dossier.topic.id);
  } catch (error) {
    console.error(error);
  }

  const analytics = await loadTopicAnalytics(id);
  const approved = dossier.statements.filter((statement) => statement.status === "approved");
  const proposals = dossier.statements.filter((statement) => statement.createdByParticipantId !== null);
  const missingAxes = uncoveredLegalAxes(dossier.statements);
  const memoryReady = isLegalMemoryComplete(dossier.topic.memory);
  const missingMemory = missingMemorySections(dossier.topic.memory);
  const votesByStatement = new Map(
    dossier.tallies.map((tally) => [tally.statementId, tally.agree + tally.disagree + tally.abstain]),
  );
  const ready = analytics.status === "ready" ? analytics : null;
  const profiles = ready
    ? buildClusterProfiles(ready.points, [...ready.insights.bridges, ...ready.insights.conflicts])
    : [];
  const points = ready
    ? ready.points.map((point) => ({ x: point.x, y: point.y, clusterId: point.cluster_id }))
    : [];
  let audit: AuditSummary | null = null;
  let auditError: string | null = null;
  if (section === "auditoria" || section === "informe") {
    try {
      audit = await readAuditSummary(dossier.topic.id, dossier.statements);
    } catch (error) {
      console.error(error);
      auditError = "No se ha podido leer el censo del expediente.";
    }
  }

  return (
    <div className="flex w-full flex-col gap-3">
      <PageBarActions
        leading={
          <>
            <StatusBadge status={dossier.topic.status} />
            <span className="shrink-0 text-sm text-muted-foreground">
              {dossier.topic.fileNumber || "Sin número"}
            </span>
          </>
        }
        trailing={
          <>
            <Link href={`/consultas/${dossier.topic.id}`} className={cn(buttonVariants({ variant: "outline" }), "h-8 px-3")}>
              Ver la consulta
            </Link>
            <ExpedienteEditor
              topicId={dossier.topic.id}
              initial={{
                fileNumber: dossier.topic.fileNumber,
                department: dossier.topic.department,
                title: dossier.topic.title,
                description: dossier.topic.description,
                resolutionUrl: dossier.topic.resolutionUrl,
                briefing: dossier.topic.briefing,
                opensAt: dossier.topic.opensAt ? isoToWallTime(dossier.topic.opensAt) : "",
                closesAt: dossier.topic.closesAt ? isoToWallTime(dossier.topic.closesAt) : "",
              }}
            />
          </>
        }
      />

      {section === "resumen" ? (
        <section className="tile px-5 py-6">
          <h2 className="text-lg font-semibold tracking-tight">Ficha administrativa</h2>
          <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
            <div className="sm:col-span-2">
              <dt className="text-muted-foreground">Objeto</dt>
              <dd className="mt-1 font-medium">{dossier.topic.description || "No consta"}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Número de expediente</dt>
              <dd className="mt-1 font-medium">{dossier.topic.fileNumber || "No consta"}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Órgano o concejalía convocante</dt>
              <dd className="mt-1 font-medium">{dossier.topic.department || "No consta"}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-muted-foreground">Resolución o decreto de inicio</dt>
              <dd className="mt-1 font-medium">
                {dossier.topic.resolutionUrl ? (
                  <a href={dossier.topic.resolutionUrl} className="underline underline-offset-2" target="_blank" rel="noreferrer">
                    {dossier.topic.resolutionUrl}
                  </a>
                ) : (
                  "No consta"
                )}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Apertura oficial</dt>
              <dd className="mt-1 font-medium">{formatOfficialInstant(dossier.topic.opensAt)}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Cierre oficial</dt>
              <dd className="mt-1 font-medium">{formatOfficialInstant(dossier.topic.closesAt)}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Activación registrada</dt>
              <dd className="mt-1 font-medium">{formatLongDate(dossier.topic.openedAt)}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Cierre registrado</dt>
              <dd className="mt-1 font-medium">{formatLongDate(dossier.topic.closedAt)}</dd>
            </div>
          </dl>
          <LifecycleControls
            topicId={dossier.topic.id}
            status={dossier.topic.status}
            approvedStatements={approved.length}
            memoryReady={memoryReady}
          />
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            El resumen, las medidas, los puntos fuertes y débiles y los documentos se preparan en{" "}
            <Link href={expedienteHref(dossier.topic.id, "/documentacion")} className="underline underline-offset-2">
              Documentación
            </Link>
            .
          </p>
          {missingMemory.length > 0 ? (
            <p className="mt-4 text-sm leading-relaxed" role="status">
              Falta redactar {missingMemory.map((section) => `el apartado ${section.code}`).join(", ")} en{" "}
              <Link href={expedienteHref(dossier.topic.id, "/memoria")} className="underline underline-offset-2">
                Memoria
              </Link>
              .
            </p>
          ) : null}
          {missingAxes.length > 0 ? (
            <p className="tile-accent mt-4 px-4 py-3 text-sm leading-relaxed" role="status">
              Falta al menos una afirmación en {missingAxes.map((axis) => axis.label).join("; ")}. Puedes cubrirlos en Afirmaciones o al aprobar una propuesta.
            </p>
          ) : null}
          <h3 className="mt-5 text-base font-semibold tracking-tight">Participación</h3>
          <div className="mt-4">
            <MetricStrip
              voters={dossier.voters}
              approved={approved.length}
              completion={questionnaireCompletion(dossier.voters, approved.length, dossier.voteCount)}
              clusters={ready ? ready.summary.clusters : null}
            />
          </div>
          {analytics.status !== "ready" ? (
            <p className="mt-4 tile px-4 py-3 text-sm leading-relaxed">
              {analytics.message}
            </p>
          ) : (
            <p className="mt-4 text-sm text-muted-foreground">
              Los dos primeros componentes explican el{" "}
              {analytics.summary.explained_variance_percent.toLocaleString("es-ES")} % de la varianza.
            </p>
          )}
        </section>
      ) : null}

      {section === "memoria" ? (
        <MemoryForm
          topicId={dossier.topic.id}
          topicStatus={dossier.topic.status}
          memory={dossier.topic.memory}
          rectification={dossier.topic.memoryRectification}
        />
      ) : null}

      {section === "mapa" ? (
        <GroupsPanel
          participants={dossier.voters}
          approvedStatements={approved.length}
          analytics={analytics}
          points={points}
          profiles={profiles}
        />
      ) : null}

      {section === "consensos" ? (
        <ConsensusSection
          topicId={dossier.topic.id}
          participants={dossier.voters}
          approved={approved}
          analytics={analytics}
        />
      ) : null}

      {section === "documentacion" ? (
        <DocumentationDesk
          topicId={dossier.topic.id}
          topicStatus={dossier.topic.status}
          briefing={dossier.topic.briefing}
          documents={documents}
        />
      ) : null}

      {section === "semilla" ? (
        <SeedStatements
          topicId={dossier.topic.id}
          topicStatus={dossier.topic.status}
          statements={dossier.statements.map((statement) => ({
            id: statement.id,
            content: statement.content,
            context: statement.context,
            status: statement.status,
            legalAxis: statement.legalAxis,
            pointsFor: statement.pointsFor,
            pointsAgainst: statement.pointsAgainst,
            institutional: statement.createdByParticipantId === null,
            votes: votesByStatement.get(statement.id) ?? 0,
          }))}
        />
      ) : null}

      {section === "moderacion" ? (
        <ModerationInbox
          topicId={dossier.topic.id}
          proposals={proposals.map((statement) => ({
            id: statement.id,
            content: statement.content,
            status: statement.status,
            legalAxis: statement.legalAxis,
            rejectionReason: statement.rejectionReason,
            pendingReason: statement.pendingRejection?.reason ?? null,
            pendingBy: statement.pendingRejection?.requestedBy ?? null,
            createdAt: statement.createdAt,
          }))}
        />
      ) : null}

      {section === "auditoria" ? (
        audit ? (
          <AuditPanel
            topicId={dossier.topic.id}
            topic={dossier.topic}
            statements={dossier.statements}
            summary={audit}
            analytics={analytics}
          />
        ) : (
          <section className="tile px-5 py-6">
            <h2 className="text-lg font-semibold tracking-tight">Auditoría</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{auditError}</p>
          </section>
        )
      ) : null}

      {section === "informe" ? (
        <ReportSection topicId={dossier.topic.id} dossier={dossier} analytics={analytics} audit={audit} auditError={auditError} />
      ) : null}
    </div>
  );
}

function ConsensusSection({
  topicId,
  participants,
  approved,
  analytics,
}: {
  topicId: string;
  participants: number;
  approved: Statement[];
  analytics: AnalyticsResult;
}) {
  const enough = sampleAllowsClustering(participants, approved.length);
  const ready = enough && analytics.status === "ready" ? analytics : null;
  const notes = new Map(approved.map((statement) => [statement.id, statement.analystNote]));
  const bridges = ready
    ? rowsFrom(ready.insights.bridges, notes, "Más del 65 % de apoyo en todos los grupos.")
    : [];
  const conflicts = ready
    ? rowsFrom(ready.insights.conflicts, notes, "Un grupo a favor y otro en contra.")
    : [];
  const neutrals = ready ? neutralItems(approved, ready.insights, notes) : [];
  const warning = !enough
    ? insufficientSampleMessage(participants, approved.length)
    : analytics.status !== "ready"
      ? `${analytics.message} No se clasifican afirmaciones sin grupos de opinión.`
      : null;

  return (
    <section className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold tracking-tight">Consensos</h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">
          Cada afirmación aprobada queda en consensos, conflictos o neutras. La valoración técnica se incorpora al
          expediente y al informe.
        </p>
      </div>
      {warning ? (
        <p className="tile-accent px-4 py-4 text-sm leading-relaxed" role="status">
          {warning}
        </p>
      ) : (
        <ConsensusBoard topicId={topicId} bridges={bridges} conflicts={conflicts} neutrals={neutrals} />
      )}
    </section>
  );
}

function neutralItems(
  approved: Statement[],
  insights: Extract<AnalyticsResult, { status: "ready" }>["insights"],
  notes: Map<string, string>,
): ConsensusItem[] {
  const placed = new Set([
    ...insights.bridges.map((item) => item.statement_id),
    ...insights.conflicts.map((item) => item.statement_id),
    ...insights.neutrals.map((item) => item.statement_id),
  ]);
  const fromService: ConsensusItem[] = insights.neutrals.map((item) => ({
    id: item.statement_id,
    content: item.content,
    note: notes.get(item.statement_id) ?? "",
    hint:
      item.abstain_ratio >= 0.4
        ? `Abstención del ${Math.round(item.abstain_ratio * 100)} %.`
        : "Dispersión o falta de posicionamiento claro.",
    groups: [],
  }));
  const leftovers: ConsensusItem[] = approved
    .filter((statement) => !placed.has(statement.id))
    .map((statement) => ({
      id: statement.id,
      content: statement.content,
      note: statement.analystNote,
      hint: "Sin posicionamiento claro.",
      groups: [],
    }));
  return [...fromService, ...leftovers];
}

async function ReportSection({
  topicId,
  dossier,
  analytics,
  audit,
  auditError,
}: {
  topicId: string;
  dossier: TopicDossier;
  analytics: AnalyticsResult;
  audit: AuditSummary | null;
  auditError: string | null;
}) {
  if (!audit) {
    return (
      <section className="tile px-5 py-6">
        <h2 className="text-lg font-semibold tracking-tight">Informe de retorno</h2>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          {auditError ?? "No se ha podido componer el informe."}
        </p>
      </section>
    );
  }
  const institution = await readInstitutionProfile();
  const ledger = await loadAuditLedger(topicId);
  const model = assembleReport(dossier, analytics, audit, institution.officialName, ledger);
  return (
    <section className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold tracking-tight">Informe de retorno</h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">
          Previsualización en formato A4 del documento del artículo 133.1. La descarga genera el mismo contenido en PDF,
          con la diligencia de constancia administrativa al final.
        </p>
      </div>
      <ScopeNoteForm topicId={topicId} initial={dossier.topic.scopeNote} locked={dossier.topic.status === "closed"} />
      <ConclusionsForm
        topicId={topicId}
        initial={dossier.topic.technicalConclusions}
        closed={dossier.topic.status === "closed"}
      />
      <DownloadReportButton topicId={topicId} />
      <ReportPreview model={model} />
    </section>
  );
}
