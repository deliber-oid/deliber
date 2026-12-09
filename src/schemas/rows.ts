import { z } from "zod";
import { asPointList } from "@/lib/argument-points";
import { normalizeCivicBriefing } from "@/lib/civic-briefing";
import { dateAtMadrid } from "@/lib/official-calendar";
import { EMPTY_LEGAL_MEMORY } from "@/lib/legal-memory";
import type { Participant, Statement, Topic, TopicDocument, Vote, VoteValue } from "@/types/domain";

const topicRowSchema = z.object({
  id: z.uuid(),
  file_number: z.string().nullable().optional(),
  department: z.string().nullable().optional(),
  title: z.string(),
  description: z.string(),
  status: z.enum(["draft", "active", "closed"]),
  created_at: z.string(),
  starts_on: z.string().nullable().optional(),
  ends_on: z.string().nullable().optional(),
  opens_at: z.string().nullable().optional(),
  closes_at: z.string().nullable().optional(),
  resolution_url: z.string().nullable().optional(),
  civic_briefing: z.unknown().optional(),
  memory_problem: z.string().nullable().optional(),
  memory_necessity: z.string().nullable().optional(),
  memory_objectives: z.string().nullable().optional(),
  memory_alternatives: z.string().nullable().optional(),
  technical_conclusions: z.string().nullable().optional(),
  memory_rectification: z.string().nullable().optional(),
  scope_note: z.string().nullable().optional(),
  integrity_code: z.string().nullable().optional(),
  integrity_issued_at: z.string().nullable().optional(),
  frozen_conclusions: z.string().nullable().optional(),
  conclusions_addenda: z.array(z.object({ at: z.string(), text: z.string() })).optional(),
  close_requested_by: z.string().nullable().optional(),
  close_requested_at: z.string().nullable().optional(),
  close_confirmed_by: z.string().nullable().optional(),
  opened_at: z.string().nullable().optional(),
  closed_at: z.string().nullable().optional(),
  updated_at: z.string().optional(),
});

function calendarDate(value: string | null | undefined): string | null {
  if (!value) return null;
  const match = /^(\d{4}-\d{2}-\d{2})/.exec(value);
  return match ? match[1] : null;
}

const participantRowSchema = z.object({
  id: z.uuid(),
  topic_id: z.uuid(),
  session_token_hash: z.string().length(64),
  created_at: z.string(),
});

const statementRowSchema = z.object({
  id: z.uuid(),
  topic_id: z.uuid(),
  content: z.string(),
  created_by_participant_id: z.uuid().nullable(),
  status: z.enum(["approved", "pending_moderation", "rejected"]),
  legal_axis: z.enum(["problem", "necessity", "objectives", "alternatives"]).nullable().optional(),
  rejection_reason: z.enum(["offensive", "duplicate", "out_of_competence"]).nullable().optional(),
  analyst_note: z.string().nullable().optional(),
  decided_at: z.string().nullable().optional(),
  decided_by: z.string().nullable().optional(),
  context: z.string().nullable().optional(),
  points_for: z.unknown().optional(),
  points_against: z.unknown().optional(),
  pending_rejection_reason: z.enum(["offensive", "duplicate", "out_of_competence"]).nullable().optional(),
  pending_rejection_by: z.string().nullable().optional(),
  created_at: z.string().optional(),
  order_index: z.number().int(),
});

const voteRowSchema = z.object({
  id: z.uuid(),
  statement_id: z.uuid(),
  participant_id: z.uuid(),
  vote_value: z.union([z.literal(-1), z.literal(0), z.literal(1)]),
  created_at: z.string(),
});

export function parseTopic(row: unknown): Topic {
  const parsed = topicRowSchema.parse(row);
  const startsOn = calendarDate(parsed.starts_on);
  const endsOn = calendarDate(parsed.ends_on);
  return {
    id: parsed.id,
    fileNumber: parsed.file_number?.trim() ?? "",
    department: parsed.department?.trim() ?? "",
    title: parsed.title,
    description: parsed.description,
    resolutionUrl: parsed.resolution_url?.trim() ?? "",
    briefing: normalizeCivicBriefing(parsed.civic_briefing),
    memory: {
      problem: parsed.memory_problem ?? EMPTY_LEGAL_MEMORY.problem,
      necessity: parsed.memory_necessity ?? EMPTY_LEGAL_MEMORY.necessity,
      objectives: parsed.memory_objectives ?? EMPTY_LEGAL_MEMORY.objectives,
      alternatives: parsed.memory_alternatives ?? EMPTY_LEGAL_MEMORY.alternatives,
    },
    technicalConclusions: parsed.technical_conclusions ?? "",
    memoryRectification: parsed.memory_rectification ?? "",
    scopeNote: parsed.scope_note ?? "",
    integrityCode: parsed.integrity_code ?? null,
    integrityIssuedAt: parsed.integrity_issued_at ?? null,
    frozenConclusions: parsed.frozen_conclusions ?? null,
    conclusionsAddenda: parsed.conclusions_addenda ?? [],
    closeRequestedBy: parsed.close_requested_by ?? null,
    closeRequestedAt: parsed.close_requested_at ?? null,
    closeConfirmedBy: parsed.close_confirmed_by ?? null,
    status: parsed.status,
    createdAt: parsed.created_at,
    startsOn,
    endsOn,
    opensAt: parsed.opens_at ?? (startsOn ? dateAtMadrid(startsOn, false) : null),
    closesAt: parsed.closes_at ?? (endsOn ? dateAtMadrid(endsOn, true) : null),
    openedAt: parsed.opened_at ?? null,
    closedAt: parsed.closed_at ?? null,
    updatedAt: parsed.updated_at ?? parsed.created_at,
  };
}

export function parseParticipant(row: unknown): Participant {
  const parsed = participantRowSchema.parse(row);
  return {
    id: parsed.id,
    topicId: parsed.topic_id,
    sessionTokenHash: parsed.session_token_hash,
    createdAt: parsed.created_at,
  };
}

export function parseStatement(row: unknown): Statement {
  const parsed = statementRowSchema.parse(row);
  return {
    id: parsed.id,
    topicId: parsed.topic_id,
    content: parsed.content,
    createdByParticipantId: parsed.created_by_participant_id,
    status: parsed.status,
    legalAxis: parsed.legal_axis ?? null,
    rejectionReason: parsed.rejection_reason ?? null,
    analystNote: parsed.analyst_note ?? "",
    decidedAt: parsed.decided_at ?? null,
    decidedBy: parsed.decided_by ?? null,
    context: parsed.context ?? "",
    pointsFor: asPointList(parsed.points_for),
    pointsAgainst: asPointList(parsed.points_against),
    pendingRejection:
      parsed.pending_rejection_reason && parsed.pending_rejection_by
        ? { reason: parsed.pending_rejection_reason, requestedBy: parsed.pending_rejection_by }
        : null,
    createdAt: parsed.created_at ?? "",
    orderIndex: parsed.order_index,
  };
}

const documentRowSchema = z.object({
  id: z.uuid(),
  topic_id: z.uuid(),
  title: z.string(),
  file_name: z.string(),
  mime_type: z.string(),
  size_bytes: z.number().int(),
  created_at: z.string(),
});

export function parseTopicDocument(row: unknown): TopicDocument {
  const parsed = documentRowSchema.parse(row);
  return {
    id: parsed.id,
    topicId: parsed.topic_id,
    title: parsed.title,
    fileName: parsed.file_name,
    mimeType: parsed.mime_type,
    sizeBytes: parsed.size_bytes,
    createdAt: parsed.created_at,
  };
}

export function parseVote(row: unknown): Vote {
  const parsed = voteRowSchema.parse(row);
  return {
    id: parsed.id,
    statementId: parsed.statement_id,
    participantId: parsed.participant_id,
    voteValue: parsed.vote_value as VoteValue,
    createdAt: parsed.created_at,
  };
}
