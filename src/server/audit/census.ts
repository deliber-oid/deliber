import { createHash } from "node:crypto";
import { LEGAL_AXIS_OPTIONS } from "@/lib/legal-axis";
import type { LegalAxis, StatementStatus, VoteValue } from "@/types/domain";

export type AuditVoteRecord = {
  createdAt: string;
  participantHash: string;
  statementId: string;
  content: string;
  legalAxis: LegalAxis | null;
  voteValue: VoteValue | null;
};

export type AuditLedger = {
  participantHashes: string[];
  votes: AuditVoteRecord[];
};

export type AuditSummary = {
  participants: number;
  registered: number;
  invalidIdentifiers: number;
  repeatedIdentifiers: number;
  agree: number;
  disagree: number;
  abstain: number;
  otherVotes: number;
  validVotes: number;
  duplicateVotes: number;
  unidentifiedVotes: number;
  approved: number;
  pending: number;
  rejected: number;
};

export type DiligenceText = {
  opening: string;
  census: string;
  duplicate: string;
  integrity: string;
  declaration: string;
};

const DISSOCIATED_HASH = /^[a-f0-9]{64}$/i;

export function isDissociatedHash(value: string): boolean {
  return DISSOCIATED_HASH.test(value);
}

export function asVoteValue(value: number): VoteValue | null {
  if (value === -1 || value === 0 || value === 1) return value;
  return null;
}

export function summarizeAudit(
  ledger: AuditLedger,
  statements: { status: StatementStatus }[],
): AuditSummary {
  const dissociated = ledger.participantHashes.filter(isDissociatedHash).map((hash) => hash.toLowerCase());
  const unique = new Set(dissociated);
  let agree = 0;
  let disagree = 0;
  let abstain = 0;
  let otherVotes = 0;
  let duplicateVotes = 0;
  let unidentifiedVotes = 0;
  const seen = new Set<string>();

  for (const vote of ledger.votes) {
    if (vote.voteValue === 1) agree += 1;
    else if (vote.voteValue === -1) disagree += 1;
    else if (vote.voteValue === 0) abstain += 1;
    else {
      otherVotes += 1;
      continue;
    }

    if (!isDissociatedHash(vote.participantHash)) {
      unidentifiedVotes += 1;
      continue;
    }

    const key = `${vote.statementId}:${vote.participantHash.toLowerCase()}`;
    if (seen.has(key)) duplicateVotes += 1;
    else seen.add(key);
  }

  return {
    participants: unique.size,
    registered: ledger.participantHashes.length,
    invalidIdentifiers: ledger.participantHashes.length - dissociated.length,
    repeatedIdentifiers: dissociated.length - unique.size,
    agree,
    disagree,
    abstain,
    otherVotes,
    validVotes: agree + disagree + abstain,
    duplicateVotes,
    unidentifiedVotes,
    approved: statements.filter((statement) => statement.status === "approved").length,
    pending: statements.filter((statement) => statement.status === "pending_moderation").length,
    rejected: statements.filter((statement) => statement.status === "rejected").length,
  };
}

function axisLabel(axis: LegalAxis | null): string {
  const option = LEGAL_AXIS_OPTIONS.find((item) => item.value === axis);
  if (!option) return "Sin encuadre";
  return `${option.article}. ${option.label}`;
}

export function standardTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toISOString();
}

export function truncatedParticipant(hash: string): string {
  if (!isDissociatedHash(hash)) return "";
  return hash.slice(0, 8).toLowerCase();
}

export function voteSense(value: VoteValue | null): string {
  if (value === 1) return "A favor";
  if (value === -1) return "En contra";
  if (value === 0) return "Me abstengo";
  return "No computable";
}

function exportableVotes(votes: AuditVoteRecord[]): AuditVoteRecord[] {
  return [...votes]
    .filter((vote) => vote.voteValue === -1 || vote.voteValue === 0 || vote.voteValue === 1)
    .sort(
      (left, right) =>
        left.createdAt.localeCompare(right.createdAt) || left.statementId.localeCompare(right.statementId),
    );
}

function csvText(value: string): string {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  if (/[",\n\r]/.test(safe)) return `"${safe.replaceAll('"', '""')}"`;
  return safe;
}

export function renderAuditCsv(votes: AuditVoteRecord[]): string {
  // Ley 19/2013: el identificador del participante sale truncado.
  const header = [
    "Marca temporal",
    "Identificador truncado",
    "Identificador de la afirmación",
    "Texto de la afirmación",
    "Eje legal del artículo 133.1",
    "Sentido del voto",
  ];
  const rows = exportableVotes(votes).map((vote) => [
    csvText(standardTimestamp(vote.createdAt)),
    csvText(truncatedParticipant(vote.participantHash)),
    csvText(vote.statementId),
    csvText(vote.content),
    csvText(axisLabel(vote.legalAxis)),
    csvText(voteSense(vote.voteValue)),
  ]);

  return `\uFEFF${[header.join(","), ...rows.map((row) => row.join(","))].join("\r\n")}\r\n`;
}

export function documentIntegrity(input: {
  topicId: string;
  issuedAt: string;
  summary: AuditSummary;
  votes: AuditVoteRecord[];
}): string {
  const rows = exportableVotes(input.votes).map((vote) =>
    [
      standardTimestamp(vote.createdAt),
      truncatedParticipant(vote.participantHash),
      vote.statementId,
      voteSense(vote.voteValue),
    ].join("|"),
  );
  const payload = [
    "agora-diligencia/1",
    input.topicId,
    standardTimestamp(input.issuedAt),
    String(input.summary.validVotes),
    String(input.summary.participants),
    ...rows,
  ].join("\n");
  return createHash("sha256").update(payload, "utf8").digest("hex");
}

export function openDataFilename(fileNumber: string, title: string): string {
  const source = fileNumber.trim() || title;
  const slug = source
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
  return `datos-abiertos-${slug || "expediente"}.csv`;
}

export function buildDiligence(summary: AuditSummary, stamp: string, integrity: string): DiligenceText {
  const dissociation =
    summary.registered === 0
      ? "No hay participantes registrados. El censo no contiene nombres, correos ni direcciones IP."
      : summary.invalidIdentifiers === 0 && summary.repeatedIdentifiers === 0
        ? `Los ${summary.participants} participantes únicos constan solo como resúmenes SHA-256. No se conserva el identificador de sesión, ni nombre, ni correo, ni dirección IP.`
        : `De ${summary.registered} registros de participante, ${summary.invalidIdentifiers} identificadores no tienen forma de resumen SHA-256 y ${summary.repeatedIdentifiers} repiten un identificador ya presente. Esos registros no se dan por censo ciego.`;

  const duplicate =
    summary.duplicateVotes === 0 && summary.unidentifiedVotes === 0
      ? "La no duplicidad se comprueba solo con el identificador criptográfico: no hay dos votos vigentes de la misma sesión sobre la misma afirmación. El índice único de afirmación y participante conserva un solo voto."
      : `La comprobación ha hallado ${summary.duplicateVotes} votos repetidos y ${summary.unidentifiedVotes} votos sin identificador disociado. Esos registros han de depurarse antes de dar el trámite por no duplicado.`;

  return {
    opening: `Los datos de este informe quedan congelados en el momento de su emisión: ${stamp}. El código de integridad corresponde a ese corte y no a un recálculo posterior.`,
    census: `Suma auditada: ${summary.validVotes} registros de voto (${summary.agree} a favor, ${summary.disagree} en contra y ${summary.abstain === 1 ? "1 abstención" : `${summary.abstain} abstenciones`}) y ${summary.participants} participantes únicos en el censo ciego, sobre ${summary.registered} registros de sesión. ${dissociation}`,
    duplicate,
    integrity,
    declaration:
      "Se hace constar el cumplimiento del artículo 5 del Reglamento (UE) 2016/679: la finalidad se limita a agregar la participación, los datos se minimizan al identificador disociado y al voto, y no se conservan datos personales. Se hace constar el cumplimiento del Esquema Nacional de Seguridad en la integridad, la trazabilidad y la minimización de este tratamiento, y el principio de neutralidad tecnológica: la verificación es un resumen SHA-256 y la exportación es un CSV abierto, sin formato propietario.",
  };
}
