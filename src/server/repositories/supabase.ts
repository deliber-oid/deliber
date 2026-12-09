import { asVoteValue, type AuditLedger } from "@/server/audit/census";
import { createAdminClient } from "@/lib/supabase/admin";
import type { ModerationInput } from "@/schemas/admin";
import { parseParticipant, parseStatement, parseTopic, parseTopicDocument, parseVote } from "@/schemas/rows";
import { ServiceError } from "@/server/errors";
import { assertParticipationOpen } from "@/server/participation-guard";
import { z } from "zod";
import type { InstitutionProfile, LegalAxis, LegalMemory, TopicMetadata, TopicStatus, VoteValue } from "@/types/domain";
import { tallyVotes } from "@/server/tallies";
import type { DeliberationRepository, SeedStatementWrite, TopicDocumentWrite, TopicStatusPatch } from "@/server/repositories/types";

const TOPIC_FIELDS =
  "id, file_number, department, title, description, resolution_url, civic_briefing, memory_problem, memory_necessity, memory_objectives, memory_alternatives, technical_conclusions, memory_rectification, scope_note, integrity_code, integrity_issued_at, frozen_conclusions, conclusions_addenda, close_requested_by, close_requested_at, close_confirmed_by, status, created_at, starts_on, ends_on, opens_at, closes_at, opened_at, closed_at, updated_at" as const;

const STATEMENT_FIELDS =
  "id, topic_id, content, created_by_participant_id, status, legal_axis, rejection_reason, analyst_note, decided_at, decided_by, context, points_for, points_against, pending_rejection_reason, pending_rejection_by, created_at, order_index" as const;

const DOCUMENT_FIELDS = "id, topic_id, title, file_name, mime_type, size_bytes, created_at" as const;

const auditStatementRow = z.object({
  id: z.string(),
  content: z.string(),
  legal_axis: z.enum(["problem", "necessity", "objectives", "alternatives"]).nullable().optional(),
});

const auditParticipantRow = z.object({
  id: z.string(),
  session_token_hash: z.string(),
});

const auditVoteRow = z.object({
  created_at: z.string(),
  vote_value: z.number(),
  statement_id: z.string(),
  participant_id: z.string(),
});

function isUniqueViolation(error: { code?: string } | null): boolean {
  return error?.code === "23505";
}

function mapVoteWriteError(error: { message?: string; code?: string }): ServiceError | typeof error {
  const message = error.message ?? "";
  if (message.includes("Valor de voto no válido")) return new ServiceError(message, 400);
  if (message.includes("Afirmación no disponible")) return new ServiceError(message, 404);
  if (message.includes("no admite") || message.includes("cerrado") || message.includes("congelad")) {
    return new ServiceError(message, 409);
  }
  return error;
}

export function createSupabaseRepository(): DeliberationRepository {
  const supabase = createAdminClient();

  async function touchTopic(topicId: string) {
    const { error } = await supabase
      .from("topics")
      .update({ updated_at: new Date().toISOString() })
      .eq("id", topicId);
    if (error) throw error;
  }

  async function requireOpenTopic(topicId: string) {
    const { data, error } = await supabase.from("topics").select("status").eq("id", topicId).maybeSingle();
    if (error) throw error;
    assertParticipationOpen(data);
  }

  return {
    async listTopicsByStatus(status: TopicStatus) {
      const { data, error } = await supabase
        .from("topics")
        .select(TOPIC_FIELDS)
        .eq("status", status)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []).map((row) => parseTopic(row));
    },

    async listAdminTopics() {
      const { data, error } = await supabase
        .from("topics")
        .select(TOPIC_FIELDS)
        .order("created_at", { ascending: false });
      if (error) throw error;
      const topics = (data ?? []).map((row) => parseTopic(row));
      return Promise.all(
        topics.map(async (topic) => {
          const [participants, approved] = await Promise.all([
            supabase.from("participants").select("id", { count: "exact", head: true }).eq("topic_id", topic.id),
            supabase
              .from("statements")
              .select("id", { count: "exact", head: true })
              .eq("topic_id", topic.id)
              .eq("status", "approved"),
          ]);
          if (participants.error) throw participants.error;
          if (approved.error) throw approved.error;
          return {
            topic,
            participants: participants.count ?? 0,
            approvedStatements: approved.count ?? 0,
          };
        })
      );
    },

    async getTopic(id: string) {
      const { data, error } = await supabase.from("topics").select(TOPIC_FIELDS).eq("id", id).maybeSingle();
      if (error) throw error;
      return data ? parseTopic(data) : null;
    },

    async createTopic(input: TopicMetadata) {
      const { data, error } = await supabase
        .from("topics")
        .insert({
          file_number: input.fileNumber,
          department: input.department,
          title: input.title,
          description: input.description,
          resolution_url: input.resolutionUrl,
          civic_briefing: input.briefing,
          starts_on: input.startsOn,
          ends_on: input.endsOn,
          opens_at: input.opensAt,
          closes_at: input.closesAt,
          status: "draft",
          updated_at: new Date().toISOString(),
        })
        .select(TOPIC_FIELDS)
        .single();
      if (error) throw error;
      return parseTopic(data);
    },

    async updateTopic(id: string, input: TopicMetadata) {
      const { data, error } = await supabase
        .from("topics")
        .update({
          file_number: input.fileNumber,
          department: input.department,
          title: input.title,
          description: input.description,
          resolution_url: input.resolutionUrl,
          civic_briefing: input.briefing,
          starts_on: input.startsOn,
          ends_on: input.endsOn,
          opens_at: input.opensAt,
          closes_at: input.closesAt,
          updated_at: new Date().toISOString(),
        })
        .eq("id", id)
        .select(TOPIC_FIELDS)
        .maybeSingle();
      if (error) throw error;
      return data ? parseTopic(data) : null;
    },

    async updateLegalMemory(id: string, memory: LegalMemory) {
      const { data, error } = await supabase
        .from("topics")
        .update({
          memory_problem: memory.problem,
          memory_necessity: memory.necessity,
          memory_objectives: memory.objectives,
          memory_alternatives: memory.alternatives,
          updated_at: new Date().toISOString(),
        })
        .eq("id", id)
        .select(TOPIC_FIELDS)
        .maybeSingle();
      if (error) throw error;
      return data ? parseTopic(data) : null;
    },

    async updateSeedStatement(topicId: string, statementId: string, input: SeedStatementWrite) {
      const { data, error } = await supabase
        .from("statements")
        .update({
          content: input.content,
          legal_axis: input.legalAxis,
          context: input.context,
          points_for: input.pointsFor,
          points_against: input.pointsAgainst,
        })
        .eq("id", statementId)
        .eq("topic_id", topicId)
        .is("created_by_participant_id", null)
        .select(STATEMENT_FIELDS)
        .maybeSingle();
      if (error) throw error;
      if (data) await touchTopic(topicId);
      return data ? parseStatement(data) : null;
    },

    async saveTechnicalConclusions(id: string, text: string) {
      const { data, error } = await supabase
        .from("topics")
        .update({ technical_conclusions: text, updated_at: new Date().toISOString() })
        .eq("id", id)
        .select(TOPIC_FIELDS)
        .maybeSingle();
      if (error) throw error;
      return data ? parseTopic(data) : null;
    },

    async saveStatementNote(topicId: string, statementId: string, note: string) {
      const { data, error } = await supabase
        .from("statements")
        .update({ analyst_note: note })
        .eq("id", statementId)
        .eq("topic_id", topicId)
        .select(STATEMENT_FIELDS)
        .maybeSingle();
      if (error) throw error;
      if (data) await touchTopic(topicId);
      return data ? parseStatement(data) : null;
    },

    async updateTopicStatus(id: string, patch: TopicStatusPatch) {
      const updatedAt = new Date().toISOString();
      const changes =
        patch.status === "active"
          ? { status: patch.status, opened_at: patch.openedAt, updated_at: updatedAt }
          : { status: patch.status, closed_at: patch.closedAt, updated_at: updatedAt };
      const { data, error } = await supabase
        .from("topics")
        .update(changes)
        .eq("id", id)
        .select(TOPIC_FIELDS)
        .maybeSingle();
      if (error) throw error;
      return data ? parseTopic(data) : null;
    },

    async countApprovedStatements(topicId: string) {
      const { count, error } = await supabase
        .from("statements")
        .select("id", { count: "exact", head: true })
        .eq("topic_id", topicId)
        .eq("status", "approved");
      if (error) throw error;
      return count ?? 0;
    },

    async createApprovedStatement(input: {
      topicId: string;
      content: string;
      legalAxis: LegalAxis;
      context?: string;
      pointsFor?: string[];
      pointsAgainst?: string[];
    }) {
      const topic = await supabase.from("topics").select("id").eq("id", input.topicId).maybeSingle();
      if (topic.error) throw topic.error;
      if (!topic.data) return null;

      const last = await supabase
        .from("statements")
        .select("order_index")
        .eq("topic_id", input.topicId)
        .order("order_index", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (last.error) throw last.error;
      const orderIndex = (last.data?.order_index ?? -1) + 1;

      const { data, error } = await supabase
        .from("statements")
        .insert({
          topic_id: input.topicId,
          content: input.content,
          status: "approved",
          legal_axis: input.legalAxis,
          context: input.context ?? "",
          points_for: input.pointsFor ?? [],
          points_against: input.pointsAgainst ?? [],
          order_index: orderIndex,
        })
        .select(STATEMENT_FIELDS)
        .single();
      if (error) throw error;
      await touchTopic(input.topicId);
      return parseStatement(data);
    },

    async moderateStatement(topicId: string, statementId: string, decision: ModerationInput) {
      const decidedAt = new Date().toISOString();
      const changes =
        decision.decision === "approve"
          ? { status: "approved" as const, legal_axis: decision.legalAxis, rejection_reason: null, decided_at: decidedAt }
          : { status: "rejected" as const, legal_axis: null, rejection_reason: decision.reason, decided_at: decidedAt };
      const { data, error } = await supabase
        .from("statements")
        .update(changes)
        .eq("id", statementId)
        .eq("topic_id", topicId)
        .eq("status", "pending_moderation")
        .not("created_by_participant_id", "is", null)
        .select(STATEMENT_FIELDS)
        .maybeSingle();
      if (error) throw error;
      if (data) await touchTopic(topicId);
      return data ? parseStatement(data) : null;
    },

    async deleteUnvotedStatement(topicId: string, statementId: string) {
      const votes = await supabase
        .from("votes")
        .select("id", { count: "exact", head: true })
        .eq("statement_id", statementId);
      if (votes.error) throw votes.error;
      if ((votes.count ?? 0) > 0) return false;

      const { data, error } = await supabase
        .from("statements")
        .delete()
        .eq("id", statementId)
        .eq("topic_id", topicId)
        .select("id")
        .maybeSingle();
      if (error) throw error;
      if (data) await touchTopic(topicId);
      return Boolean(data);
    },

    async getOrCreateParticipant(topicId: string, sessionTokenHash: string) {
      const existing = await supabase
        .from("participants")
        .select("id, topic_id, session_token_hash, created_at")
        .eq("topic_id", topicId)
        .eq("session_token_hash", sessionTokenHash)
        .maybeSingle();
      if (existing.error) throw existing.error;
      if (existing.data) return parseParticipant(existing.data);

      const inserted = await supabase
        .from("participants")
        .insert({ topic_id: topicId, session_token_hash: sessionTokenHash })
        .select("id, topic_id, session_token_hash, created_at")
        .single();

      if (inserted.error && isUniqueViolation(inserted.error)) {
        const again = await supabase
          .from("participants")
          .select("id, topic_id, session_token_hash, created_at")
          .eq("topic_id", topicId)
          .eq("session_token_hash", sessionTokenHash)
          .single();
        if (again.error) throw again.error;
        return parseParticipant(again.data);
      }
      if (inserted.error) throw inserted.error;
      return parseParticipant(inserted.data);
    },

    async listApprovedStatements(topicId: string) {
      const { data, error } = await supabase
        .from("statements")
        .select(STATEMENT_FIELDS)
        .eq("topic_id", topicId)
        .eq("status", "approved")
        .order("order_index", { ascending: true })
        .order("id", { ascending: true });
      if (error) throw error;
      return (data ?? []).map((row) => parseStatement(row));
    },

    async getStatement(id: string) {
      const { data, error } = await supabase
        .from("statements")
        .select("id, topic_id, content, created_by_participant_id, status, order_index")
        .eq("id", id)
        .maybeSingle();
      if (error) throw error;
      return data ? parseStatement(data) : null;
    },

    async listVotesByParticipant(participantId: string) {
      const { data, error } = await supabase
        .from("votes")
        .select("id, statement_id, participant_id, vote_value, created_at")
        .eq("participant_id", participantId);
      if (error) throw error;
      return (data ?? []).map((row) => parseVote(row));
    },

    async upsertVote(input: { statementId: string; participantId: string; voteValue: VoteValue }) {
      if (input.voteValue !== -1 && input.voteValue !== 0 && input.voteValue !== 1) {
        throw new ServiceError("Valor de voto no válido.", 400);
      }
      const { data, error } = await supabase.rpc("cast_deliberative_vote", {
        p_statement_id: input.statementId,
        p_participant_id: input.participantId,
        p_vote_value: input.voteValue,
      });
      if (error) throw mapVoteWriteError(error);
      const row = Array.isArray(data) ? data[0] : data;
      if (!row) throw new ServiceError("No se ha registrado el voto.", 500);
      return parseVote(row);
    },

    async createPendingStatement(input: { topicId: string; content: string; participantId: string }) {
      await requireOpenTopic(input.topicId);
      const last = await supabase
        .from("statements")
        .select("order_index")
        .eq("topic_id", input.topicId)
        .order("order_index", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (last.error) throw last.error;
      const orderIndex = (last.data?.order_index ?? -1) + 1;

      const { data, error } = await supabase
        .from("statements")
        .insert({
          topic_id: input.topicId,
          content: input.content,
          created_by_participant_id: input.participantId,
          status: "pending_moderation",
          order_index: orderIndex,
        })
        .select("id, topic_id, content, created_by_participant_id, status, order_index")
        .single();
      if (error) throw error;
      return parseStatement(data);
    },

    async listInstitutionalTopics() {
      const { data, error } = await supabase
        .from("topics")
        .select(TOPIC_FIELDS)
        .in("status", ["active", "closed"])
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []).map((row) => parseTopic(row));
    },

    async getTopicDossier(topicId: string) {
      const topicResult = await supabase
        .from("topics")
        .select(TOPIC_FIELDS)
        .eq("id", topicId)
        .maybeSingle();
      if (topicResult.error) throw topicResult.error;
      if (!topicResult.data) return null;
      const topic = parseTopic(topicResult.data);

      const statementResult = await supabase
        .from("statements")
        .select(STATEMENT_FIELDS)
        .eq("topic_id", topicId)
        .order("order_index", { ascending: true })
        .order("id", { ascending: true });
      if (statementResult.error) throw statementResult.error;
      const statements = (statementResult.data ?? []).map((row) => parseStatement(row));
      const approvedIds = statements.filter((statement) => statement.status === "approved").map((statement) => statement.id);

      const sessionCount = await supabase
        .from("participants")
        .select("id", { count: "exact", head: true })
        .eq("topic_id", topicId);
      if (sessionCount.error) throw sessionCount.error;

      let voteRows: { statement_id: string; participant_id: string; vote_value: number }[] = [];
      if (approvedIds.length > 0) {
        const voteResult = await supabase
          .from("votes")
          .select("statement_id, participant_id, vote_value")
          .in("statement_id", approvedIds);
        if (voteResult.error) throw voteResult.error;
        voteRows = voteResult.data ?? [];
      }

      return {
        topic,
        statements,
        tallies: tallyVotes(voteRows.map((row) => ({ statementId: row.statement_id, voteValue: row.vote_value }))),
        sessions: sessionCount.count ?? 0,
        voters: new Set(voteRows.map((row) => row.participant_id)).size,
        voteCount: voteRows.length,
      };
    },

    async getAuditLedger(topicId: string): Promise<AuditLedger | null> {
      const topicResult = await supabase.from("topics").select("id").eq("id", topicId).maybeSingle();
      if (topicResult.error) throw topicResult.error;
      if (!topicResult.data) return null;

      const statementResult = await supabase
        .from("statements")
        .select("id, content, legal_axis")
        .eq("topic_id", topicId)
        .eq("status", "approved");
      if (statementResult.error) throw statementResult.error;
      const statements = (statementResult.data ?? []).map((row) => auditStatementRow.parse(row));

      const participantResult = await supabase
        .from("participants")
        .select("id, session_token_hash")
        .eq("topic_id", topicId);
      if (participantResult.error) throw participantResult.error;
      const participants = (participantResult.data ?? []).map((row) => auditParticipantRow.parse(row));

      const byStatement = new Map(statements.map((statement) => [statement.id, statement]));
      const byParticipant = new Map(participants.map((participant) => [participant.id, participant.session_token_hash]));
      const statementIds = statements.map((statement) => statement.id);
      let voteRows: z.infer<typeof auditVoteRow>[] = [];
      if (statementIds.length > 0) {
        const voteResult = await supabase
          .from("votes")
          .select("created_at, vote_value, statement_id, participant_id")
          .in("statement_id", statementIds);
        if (voteResult.error) throw voteResult.error;
        voteRows = (voteResult.data ?? []).map((row) => auditVoteRow.parse(row));
      }

      return {
        participantHashes: participants.map((participant) => participant.session_token_hash),
        votes: voteRows.flatMap((vote) => {
          const statement = byStatement.get(vote.statement_id);
          if (!statement) return [];
          return [
            {
              createdAt: vote.created_at,
              participantHash: byParticipant.get(vote.participant_id) ?? "",
              statementId: statement.id,
              content: statement.content,
              legalAxis: statement.legal_axis ?? null,
              voteValue: asVoteValue(vote.vote_value),
            },
          ];
        }),
      };
    },

    async setStatementLegalAxis(topicId: string, statementId: string, legalAxis: LegalAxis | null) {
      const { data, error } = await supabase
        .from("statements")
        .update({ legal_axis: legalAxis })
        .eq("id", statementId)
        .eq("topic_id", topicId)
        .select(STATEMENT_FIELDS)
        .maybeSingle();
      if (error) throw error;
      if (data) await touchTopic(topicId);
      return data ? parseStatement(data) : null;
    },

    async getMunicipalCensus() {
      const [participants, votes, pending] = await Promise.all([
        supabase.from("participants").select("session_token_hash"),
        supabase.from("votes").select("id", { count: "exact", head: true }),
        supabase
          .from("statements")
          .select("id", { count: "exact", head: true })
          .eq("status", "pending_moderation")
          .not("created_by_participant_id", "is", null),
      ]);
      if (participants.error) throw participants.error;
      if (votes.error) throw votes.error;
      if (pending.error) throw pending.error;
      return {
        blindCensus: new Set((participants.data ?? []).map((row) => row.session_token_hash)).size,
        votes: votes.count ?? 0,
        pendingProposals: pending.count ?? 0,
      };
    },

    async readInstitutionProfile() {
      const { data, error } = await supabase
        .from("institution_settings")
        .select("official_name, coat_of_arms_url, electronic_office_url, registry_url, privacy_text, updated_at")
        .eq("id", 1)
        .maybeSingle();
      if (error) throw error;
      if (!data) {
        return {
          officialName: "",
          coatOfArmsUrl: "",
          electronicOfficeUrl: "",
          registryUrl: "",
          privacyText: "",
          updatedAt: null,
        };
      }
      return {
        officialName: data.official_name,
        coatOfArmsUrl: data.coat_of_arms_url,
        electronicOfficeUrl: data.electronic_office_url,
        registryUrl: data.registry_url,
        privacyText: data.privacy_text,
        updatedAt: data.updated_at,
      };
    },

    async findParticipant(topicId: string, sessionTokenHash: string) {
      const existing = await supabase
        .from("participants")
        .select("id, topic_id, session_token_hash, created_at")
        .eq("topic_id", topicId)
        .eq("session_token_hash", sessionTokenHash)
        .maybeSingle();
      if (existing.error) throw existing.error;
      return existing.data ? parseParticipant(existing.data) : null;
    },

    async issueVales(topicId: string, codeHashes: string[]) {
      if (codeHashes.length === 0) return;
      const { error } = await supabase.from("participation_vales").insert(
        codeHashes.map((codeHash) => ({ topic_id: topicId, code_hash: codeHash })),
      );
      if (error) throw error;
    },

    async listVales(topicId: string) {
      const { data, error } = await supabase
        .from("participation_vales")
        .select("id, created_at, redeemed_at")
        .eq("topic_id", topicId)
        .order("created_at", { ascending: true });
      if (error) throw error;
      return (data ?? []).map((row) => ({
        id: row.id,
        createdAt: row.created_at,
        redeemedAt: row.redeemed_at,
      }));
    },

    async redeemVale(input: { topicId: string; codeHash: string; participantId: string }) {
      const vale = await supabase
        .from("participation_vales")
        .select("id, participant_id")
        .eq("topic_id", input.topicId)
        .eq("code_hash", input.codeHash)
        .maybeSingle();
      if (vale.error) throw vale.error;
      if (!vale.data) throw new ServiceError("Ese vale no corresponde a esta consulta.", 404);
      const owned = await supabase
        .from("participation_vales")
        .select("id")
        .eq("topic_id", input.topicId)
        .eq("participant_id", input.participantId)
        .neq("id", vale.data.id)
        .maybeSingle();
      if (owned.error) throw owned.error;
      if (owned.data) throw new ServiceError("Esta sesión ya ha canjeado un vale.", 409);
      if (vale.data.participant_id && vale.data.participant_id !== input.participantId) {
        throw new ServiceError("Ese vale ya se ha usado.", 409);
      }
      if (vale.data.participant_id === input.participantId) return "already" as const;
      const updated = await supabase
        .from("participation_vales")
        .update({ participant_id: input.participantId, redeemed_at: new Date().toISOString() })
        .eq("id", vale.data.id)
        .is("participant_id", null);
      if (updated.error) throw updated.error;
      return "redeemed" as const;
    },

    async participantHasVale(topicId: string, participantId: string) {
      const { count, error } = await supabase
        .from("participation_vales")
        .select("id", { count: "exact", head: true })
        .eq("topic_id", topicId)
        .eq("participant_id", participantId);
      if (error) throw error;
      return (count ?? 0) > 0;
    },

    async saveTopicCivic(id, patch) {
      const row: Record<string, unknown> = { updated_at: new Date().toISOString() };
      if (patch.memoryRectification !== undefined) row.memory_rectification = patch.memoryRectification;
      if (patch.scopeNote !== undefined) row.scope_note = patch.scopeNote;
      if (patch.integrityCode !== undefined) row.integrity_code = patch.integrityCode;
      if (patch.integrityIssuedAt !== undefined) row.integrity_issued_at = patch.integrityIssuedAt;
      if (patch.frozenConclusions !== undefined) row.frozen_conclusions = patch.frozenConclusions;
      if (patch.conclusionsAddenda !== undefined) row.conclusions_addenda = patch.conclusionsAddenda;
      if (patch.closeRequestedBy !== undefined) row.close_requested_by = patch.closeRequestedBy;
      if (patch.closeRequestedAt !== undefined) row.close_requested_at = patch.closeRequestedAt;
      if (patch.closeConfirmedBy !== undefined) row.close_confirmed_by = patch.closeConfirmedBy;
      const { data, error } = await supabase.from("topics").update(row).eq("id", id).select(TOPIC_FIELDS).maybeSingle();
      if (error) throw error;
      return data ? parseTopic(data) : null;
    },

    async holdRejection(topicId, statementId, pending) {
      const { data, error } = await supabase
        .from("statements")
        .update({
          pending_rejection_reason: pending.reason,
          pending_rejection_by: pending.requestedBy,
        })
        .eq("id", statementId)
        .eq("topic_id", topicId)
        .eq("status", "pending_moderation")
        .select(STATEMENT_FIELDS)
        .maybeSingle();
      if (error) throw error;
      return data ? parseStatement(data) : null;
    },

    async markDecision(topicId, statementId, actor) {
      const { data, error } = await supabase
        .from("statements")
        .update({
          decided_by: actor,
          pending_rejection_reason: null,
          pending_rejection_by: null,
        })
        .eq("id", statementId)
        .eq("topic_id", topicId)
        .select(STATEMENT_FIELDS)
        .maybeSingle();
      if (error) throw error;
      return data ? parseStatement(data) : null;
    },

    async updateStatementAnalysis(topicId, statementId, input) {
      const { data, error } = await supabase
        .from("statements")
        .update({ points_for: input.pointsFor, points_against: input.pointsAgainst })
        .eq("id", statementId)
        .eq("topic_id", topicId)
        .eq("status", "approved")
        .select(STATEMENT_FIELDS)
        .maybeSingle();
      if (error) throw error;
      if (data) await touchTopic(topicId);
      return data ? parseStatement(data) : null;
    },

    async updateCivicBriefing(id, briefing) {
      const { data, error } = await supabase
        .from("topics")
        .update({ civic_briefing: briefing, updated_at: new Date().toISOString() })
        .eq("id", id)
        .select(TOPIC_FIELDS)
        .maybeSingle();
      if (error) throw error;
      return data ? parseTopic(data) : null;
    },

    async listTopicDocuments(topicId) {
      const { data, error } = await supabase
        .from("topic_documents")
        .select(DOCUMENT_FIELDS)
        .eq("topic_id", topicId)
        .order("created_at", { ascending: true });
      if (error) throw error;
      return (data ?? []).map((row) => parseTopicDocument(row));
    },

    async getTopicDocument(id) {
      const { data, error } = await supabase
        .from("topic_documents")
        .select(DOCUMENT_FIELDS)
        .eq("id", id)
        .maybeSingle();
      if (error) throw error;
      return data ? parseTopicDocument(data) : null;
    },

    async addTopicDocument(input: TopicDocumentWrite) {
      const { data, error } = await supabase
        .from("topic_documents")
        .insert({
          id: input.id,
          topic_id: input.topicId,
          title: input.title,
          file_name: input.fileName,
          mime_type: input.mimeType,
          size_bytes: input.sizeBytes,
        })
        .select(DOCUMENT_FIELDS)
        .single();
      if (error) throw error;
      await touchTopic(input.topicId);
      return parseTopicDocument(data);
    },

    async deleteTopicDocument(topicId, documentId) {
      const { data, error } = await supabase
        .from("topic_documents")
        .delete()
        .eq("id", documentId)
        .eq("topic_id", topicId)
        .select("id");
      if (error) throw error;
      if ((data ?? []).length > 0) await touchTopic(topicId);
      return (data ?? []).length > 0;
    },

    async saveInstitutionProfile(input: InstitutionProfile) {
      const updatedAt = new Date().toISOString();
      const { data, error } = await supabase
        .from("institution_settings")
        .upsert({
          id: 1,
          official_name: input.officialName,
          coat_of_arms_url: input.coatOfArmsUrl,
          electronic_office_url: input.electronicOfficeUrl,
          registry_url: input.registryUrl,
          privacy_text: input.privacyText,
          updated_at: updatedAt,
        })
        .select("official_name, coat_of_arms_url, electronic_office_url, registry_url, privacy_text, updated_at")
        .single();
      if (error) throw error;
      return {
        officialName: data.official_name,
        coatOfArmsUrl: data.coat_of_arms_url,
        electronicOfficeUrl: data.electronic_office_url,
        registryUrl: data.registry_url,
        privacyText: data.privacy_text,
        updatedAt: data.updated_at,
      };
    },
  };
}
