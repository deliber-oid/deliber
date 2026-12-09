import { buildDiligence, documentIntegrity, type AuditLedger, type AuditSummary } from "@/server/audit/census";
import { buildClusterProfiles } from "@/lib/cluster-profiles";
import { formatDateTime, formatExactDateTime, formatLongDate, formatOfficialInstant } from "@/lib/format-date";
import { insufficientSampleMessage, sampleAllowsClustering } from "@/lib/sample-threshold";
import { legalAxisLabel } from "@/lib/legal-axis";
import { formatRatio, questionnaireCompletion } from "@/lib/participation";
import type { ClusterSupport } from "@/schemas/analytics";
import type { AnalyticsResult } from "@/server/analytics/client";
import type { ReportModel, ReportStatement } from "@/server/reports/model";
import type { Statement, StatementTally, TopicDossier } from "@/types/domain";

const SYSTEM_NOTE =
  "Cada persona entra con Cl@ve o con certificado electrónico del territorio de la consulta. En el censo se conserva el resumen SHA-256 de ese sujeto, no el documento. Sobre cada afirmación hay una sola respuesta vigente: se puede sustituir hasta el cierre del plazo. No se recogen dirección IP ni contraseña, en aplicación del principio de minimización del artículo 5 del Reglamento (UE) 2016/679. Esta memoria no certifica, por sí sola, el cumplimiento íntegro de ese Reglamento ni la publicación del anuncio en el portal, el plazo o la consulta a organizaciones representativas.";

const LEGAL_CLAUSE =
  "El presente documento recoge los resultados agregados del trámite de consulta pública previa previsto en el artículo 133.1 de la Ley 39/2015, de 1 de octubre, del Procedimiento Administrativo Común de las Administraciones Públicas. Se incorpora al expediente administrativo. Carece de carácter vinculante respecto de la potestad reglamentaria del Ayuntamiento, que conserva la competencia para aprobar, modificar o no aprobar la norma.";

const SIGNATURE_NOTE =
  "Este archivo no lleva firma electrónica. El instructor debe fecharlo, firmarlo e incorporarlo al expediente. No sustituye el acto administrativo ni la memoria de la secretaría.";

function institutionName(officialName?: string): string {
  const stored = officialName?.trim();
  if (stored) return stored;
  const value = process.env.INSTITUTION_NAME?.trim();
  return value || "Administración convocante";
}

function institutionPlace(): string {
  const value = process.env.INSTITUTION_PLACE?.trim();
  return value || "sede electrónica";
}

function percent(ratio: number): string {
  return `${Math.round(ratio * 100)} %`;
}

function tallyOf(dossier: TopicDossier, statementId: string): StatementTally | undefined {
  return dossier.tallies.find((tally) => tally.statementId === statementId);
}

function observed(tally: StatementTally | undefined): number {
  if (!tally) return 0;
  return tally.agree + tally.disagree + tally.abstain;
}

function aggregateLine(tally: StatementTally | undefined): string {
  if (!tally || observed(tally) === 0) return "Sin votos observados.";
  const total = observed(tally);
  const agree = Math.round((tally.agree / total) * 100);
  const abstentions = tally.abstain === 1 ? "1 abstención" : `${tally.abstain} abstenciones`;
  return `${tally.agree} a favor (${agree} %), ${tally.disagree} en contra, ${abstentions}. ${total} ${total === 1 ? "voto observado" : "votos observados"}.`;
}

function groupLine(support: ClusterSupport[]): string {
  if (support.length === 0) return "Sin desglose por grupo.";
  return support
    .map((item) => `Grupo ${item.cluster_id}: ${percent(item.agree_ratio)} a favor sobre ${item.voters} votos`)
    .join(". ");
}

function minAgree(support: ClusterSupport[]): number {
  if (support.length === 0) return 0;
  return Math.min(...support.map((item) => item.agree_ratio));
}

function supportLookup(analytics: Extract<AnalyticsResult, { status: "ready" }>) {
  const map = new Map<string, ClusterSupport[]>();
  for (const statement of analytics.insights.bridges) map.set(statement.statement_id, statement.support_by_cluster);
  for (const statement of analytics.insights.conflicts) map.set(statement.statement_id, statement.support_by_cluster);
  return map;
}

function toStatement(statement: Statement, dossier: TopicDossier, support: ClusterSupport[] | null): ReportStatement {
  return {
    content: statement.content,
    detail: `${legalAxisLabel(statement.legalAxis)}. ${aggregateLine(tallyOf(dossier, statement.id))}`,
    groups: support ? groupLine(support) : "Sin desglose por grupo.",
    note: statement.analystNote.trim(),
  };
}

function closingText(dossier: TopicDossier): string {
  if (dossier.topic.closedAt) {
    return `Diligencia para hacer constar la finalización del trámite de consulta previa, cerrado el ${formatLongDate(dossier.topic.closedAt)}. Se extiende la presente memoria para su incorporación al expediente, a fin de que conste el resultado agregado de la consulta.`;
  }
  return `No consta fecha de cierre: el trámite figura abierto y esta memoria es un estado intermedio, no la acreditación del cierre. Diligencia para hacer constar la finalización del trámite de consulta previa. La fórmula queda preparada para cuando el órgano convocante declare cerrado el trámite y el instructor la feche y la firme.`;
}

export function assembleReport(
  dossier: TopicDossier,
  analytics: AnalyticsResult,
  audit: AuditSummary,
  officialName: string | undefined,
  ledger: AuditLedger,
): ReportModel {
  const approved = dossier.statements.filter((statement) => statement.status === "approved");
  const proposals = dossier.statements.filter((statement) => statement.createdByParticipantId !== null).length;
  const completion = questionnaireCompletion(dossier.voters, approved.length, dossier.voteCount);
  const sampleOk = sampleAllowsClustering(dossier.voters, approved.length);
  const ready = analytics.status === "ready" && sampleOk ? analytics : null;
  const supports = ready ? supportLookup(ready) : null;
  const bridgeIds = new Set(ready?.insights.bridges.map((statement) => statement.statement_id) ?? []);

  const problemTagged = approved.filter((statement) => statement.legalAxis === "problem");
  const problemBridges = problemTagged.filter((statement) => bridgeIds.has(statement.id));
  const problemRemainder = problemTagged.filter((statement) => !bridgeIds.has(statement.id));
  const unanimous = problemBridges.filter((statement) => minAgree(supports?.get(statement.id) ?? []) >= 0.99);

  const necessityTagged = approved
    .filter((statement) => statement.legalAxis === "necessity")
    .sort((left, right) => observed(tallyOf(dossier, right.id)) - observed(tallyOf(dossier, left.id)));
  const unframed =
    necessityTagged.length === 0
      ? [...approved]
          .sort((left, right) => observed(tallyOf(dossier, right.id)) - observed(tallyOf(dossier, left.id)))
          .filter((statement) => observed(tallyOf(dossier, statement.id)) > 0)
          .slice(0, 3)
      : [];

  const conflicts = ready?.insights.conflicts ?? [];
  const profiles = ready ? buildClusterProfiles(ready.points, [...ready.insights.bridges, ...ready.insights.conflicts]) : [];

  const alternatives = approved.filter((statement) => statement.legalAxis === "alternatives");
  const objectives = approved.filter((statement) => statement.legalAxis === "objectives");
  const agreements = alternatives.filter((statement) => bridgeIds.has(statement.id));
  const nearAgreements: Statement[] = [];
  const used = new Set([...problemBridges, ...agreements, ...nearAgreements].map((statement) => statement.id));
  const unclassified = approved.filter((statement) => bridgeIds.has(statement.id) && !used.has(statement.id));

  const statusLabel = dossier.topic.status === "closed" ? "Trámite cerrado" : "Trámite abierto";
  const issuedAt = dossier.topic.integrityIssuedAt ?? new Date().toISOString();
  const integrity =
    dossier.topic.integrityCode ??
    documentIntegrity({
      topicId: dossier.topic.id,
      issuedAt,
      summary: audit,
      votes: ledger.votes,
    });
  const diligence = buildDiligence(audit, formatExactDateTime(issuedAt), integrity);

  return {
    institution: institutionName(officialName),
    place: institutionPlace(),
    generatedAt: formatDateTime(issuedAt),
    title: dossier.topic.title,
    fileNumber: dossier.topic.fileNumber || "No consta",
    department: dossier.topic.department || "No consta",
    officialOpen: formatOfficialInstant(dossier.topic.opensAt),
    officialClose: formatOfficialInstant(dossier.topic.closesAt),
    participationVolume: `${audit.participants} sesiones en el censo ciego, ${dossier.voters} personas votantes y ${dossier.voteCount} votos observados.`,
    statusLabel,
    openedAt: formatLongDate(dossier.topic.openedAt),
    closedAt: formatLongDate(dossier.topic.closedAt),
    lead: "Memoria técnica de retorno de la consulta pública previa, para su incorporación al expediente. Ordena el resultado agregado de la votación disociada en los apartados del artículo 133.1 de la Ley 39/2015, de 1 de octubre, del Procedimiento Administrativo Común de las Administraciones Públicas.",
    systemNote: SYSTEM_NOTE,
    sessions: String(dossier.sessions),
    voters: String(dossier.voters),
    votes: String(dossier.voteCount),
    approved: String(approved.length),
    proposals: String(proposals),
    completion: formatRatio(completion),
    completionNote:
      "Compleción del cuestionario: votos observados divididos por personas votantes y por afirmaciones aprobadas. No es un porcentaje de población ni del padrón municipal. El censo activo de esta memoria es el número de sesiones disociadas abiertas en el trámite.",
    analyticsNote: ready
      ? `El plano retiene ${ready.summary.clusters} grupos de opinión. Los dos primeros componentes explican el ${ready.summary.explained_variance_percent.toLocaleString("es-ES")} % de la varianza.`
      : !sampleOk || analytics.status === "ready"
        ? insufficientSampleMessage(dossier.voters, approved.length)
        : analytics.message,
    clusters: ready ? String(ready.summary.clusters) : "No disponible",
    variance: ready
      ? `PC1 ${ready.summary.component_variance_percent[0].toLocaleString("es-ES")} %; PC2 ${ready.summary.component_variance_percent[1].toLocaleString("es-ES")} %.`
      : "Sin descomposición: no hay plano utilizable.",
    problemStatements: problemBridges.map((statement) => toStatement(statement, dossier, supports?.get(statement.id) ?? null)),
    problemRemainder: (ready ? problemRemainder : problemTagged).map((statement) =>
      toStatement(statement, dossier, supports?.get(statement.id) ?? null)
    ),
    problemRemainderLabel: ready
      ? "Afirmaciones del problema sin respaldo transversal"
      : "Afirmaciones encuadradas en el problema, sin desglose por grupo",
    problemGap: !ready
        ? "No se afirma respaldo transversal por grupos. La muestra no permite ese desglose."
        : problemTagged.length === 0
          ? "No hay afirmaciones encuadradas en el artículo 133.1.a. La secretaría debe asignar ese eje antes de extraer un diagnóstico."
          : problemBridges.length === 0
            ? "Ninguna afirmación encuadrada en el problema supera el 65 % de acuerdo en todos los grupos a la vez."
            : null,
    unanimousNote: !ready
        ? "No se califica la unanimidad: no hay agrupación utilizable."
        : unanimous.length > 0
          ? `Unanimidad práctica (al menos el 99 % de acuerdo en todos los grupos): ${unanimous.map((statement) => statement.content).join(" ")}`
          : "Ninguna afirmación del problema alcanza el 99 % de acuerdo en todos los grupos. No se afirma unanimidad.",
    necessityFraming:
      necessityTagged.length > 0
        ? "Indicador de movilización: número de votos observados en las afirmaciones que la secretaría ha encuadrado como necesidad y oportunidad. No mide urgencia jurídica por sí solo."
        : "No hay afirmaciones encuadradas en el art. 133.1.b. Las tres siguientes son las de mayor movilización observada y no se les atribuye el sentido de necesidad.",
    necessityStatements: (necessityTagged.length > 0 ? necessityTagged : unframed).map((statement) =>
      toStatement(statement, dossier, supports?.get(statement.id) ?? null)
    ),
    necessityGap:
      necessityTagged.length === 0 && unframed.length === 0
        ? "No hay votos observados con los que ordenar una movilización."
        : null,
    objectiveStatements: objectives.map((statement) => toStatement(statement, dossier, supports?.get(statement.id) ?? null)),
    conflictIntro:
      "Líneas de tensión entre grupos de opinión. Si la norma no recoge una solución intermedia, es previsible que las alegaciones se concentren en estas afirmaciones. El plano no clasifica personas ni acredita una ideología.",
    conflicts: conflicts.map((statement) => ({
      content: statement.content,
      detail: `${statement.polarized ? "Polarización superior al 75 % en sentidos opuestos." : "Divergencia de medias de al menos un punto."} Diferencia de medias: ${statement.divergence.toLocaleString("es-ES")}.`,
      groups: groupLine(statement.support_by_cluster),
      note: dossier.statements.find((item) => item.id === statement.statement_id)?.analystNote.trim() ?? "",
    })),
    conflictGap: !ready
        ? "No se identifican líneas rojas: no hay agrupación utilizable."
        : conflicts.length === 0
          ? "No se han detectado afirmaciones polarizantes con los umbrales aplicados."
          : null,
    points: ready ? ready.points.map((point) => ({ x: point.x, y: point.y, clusterId: point.cluster_id })) : [],
    legend: profiles.map((profile) => ({
      clusterId: profile.clusterId,
      size: profile.size,
      line:
        profile.traits.length > 0
          ? profile.traits.join(" ")
          : "Sin afirmación claramente distintiva respecto del resto de grupos.",
    })),
    agreements: agreements.map((statement) => toStatement(statement, dossier, supports?.get(statement.id) ?? null)),
    nearAgreements: nearAgreements.map((statement) => toStatement(statement, dossier, supports?.get(statement.id) ?? null)),
    unclassifiedBridges: unclassified.map((statement) => toStatement(statement, dossier, supports?.get(statement.id) ?? null)),
    agreementGap: !ready
        ? "No puede afirmarse un acuerdo superior al 65 % en todos los grupos: no hay agrupación utilizable."
        : agreements.length === 0
          ? "Ninguna solución encuadrada en el art. 133.1.d supera el 65 % de acuerdo en todos los grupos."
          : null,
    technicalConclusions:
      (dossier.topic.frozenConclusions ?? dossier.topic.technicalConclusions).trim() ||
      "La ponencia técnica no ha consignado conclusiones.",
    conclusionsAddenda: dossier.topic.conclusionsAddenda.map(
      (item) => `${formatExactDateTime(item.at)} — ${item.text}`,
    ),
    scopeNote: dossier.topic.scopeNote.trim(),
    audienceNote: `Los porcentajes describen a quienes participaron (${dossier.voters === 1 ? "1 persona" : `${dossier.voters} personas`}), no al conjunto del municipio.`,
    integritySealed: Boolean(dossier.topic.integrityCode),
    legalClause: LEGAL_CLAUSE,
    closing: closingText(dossier),
    signatureNote: SIGNATURE_NOTE,
    diligenceOpening: diligence.opening,
    diligenceCensus: diligence.census,
    diligenceDuplicate: diligence.duplicate,
    diligenceIntegrity: diligence.integrity,
    diligenceDeclaration: diligence.declaration,
  };
}
