import type { ModerationInput } from "@/schemas/admin";
import type { AuditLedger } from "@/server/audit/census";
import type {
  AdminTopicSummary,
  InstitutionProfile,
  LegalAxis,
  MunicipalCensus,
  Participant,
  PendingRejection,
  Statement,
  LegalMemory,
  Topic,
  TopicDocument,
  TopicDossier,
  TopicMetadata,
  TopicStatus,
  Vote,
  VoteValue,
} from "@/types/domain";

export type TopicStatusPatch =
  | { status: "active"; openedAt: string }
  | { status: "closed"; closedAt: string };

export type SeedStatementWrite = {
  content: string;
  legalAxis: LegalAxis;
  context: string;
  pointsFor: string[];
  pointsAgainst: string[];
};

export type TopicDocumentWrite = {
  id: string;
  topicId: string;
  title: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
};

export type DeliberationRepository = {
  listTopicsByStatus(status: TopicStatus): Promise<Topic[]>;
  listAdminTopics(): Promise<AdminTopicSummary[]>;
  getTopic(id: string): Promise<Topic | null>;
  createTopic(input: TopicMetadata): Promise<Topic>;
  updateTopic(id: string, input: TopicMetadata): Promise<Topic | null>;
  updateLegalMemory(id: string, memory: LegalMemory): Promise<Topic | null>;
  updateSeedStatement(topicId: string, statementId: string, input: SeedStatementWrite): Promise<Statement | null>;
  updateStatementAnalysis(
    topicId: string,
    statementId: string,
    input: { pointsFor: string[]; pointsAgainst: string[] },
  ): Promise<Statement | null>;
  updateCivicBriefing(id: string, briefing: Topic["briefing"]): Promise<Topic | null>;
  listTopicDocuments(topicId: string): Promise<TopicDocument[]>;
  getTopicDocument(id: string): Promise<TopicDocument | null>;
  addTopicDocument(input: TopicDocumentWrite): Promise<TopicDocument>;
  deleteTopicDocument(topicId: string, documentId: string): Promise<boolean>;
  saveTechnicalConclusions(id: string, text: string): Promise<Topic | null>;
  saveStatementNote(topicId: string, statementId: string, note: string): Promise<Statement | null>;
  updateTopicStatus(id: string, patch: TopicStatusPatch): Promise<Topic | null>;
  countApprovedStatements(topicId: string): Promise<number>;
  createApprovedStatement(input: {
    topicId: string;
    content: string;
    legalAxis: LegalAxis;
    context?: string;
    pointsFor?: string[];
    pointsAgainst?: string[];
  }): Promise<Statement | null>;
  moderateStatement(topicId: string, statementId: string, decision: ModerationInput): Promise<Statement | null>;
  deleteUnvotedStatement(topicId: string, statementId: string): Promise<boolean>;
  getOrCreateParticipant(topicId: string, sessionTokenHash: string): Promise<Participant>;
  findParticipant(topicId: string, sessionTokenHash: string): Promise<Participant | null>;
  issueVales(topicId: string, codeHashes: string[]): Promise<void>;
  listVales(topicId: string): Promise<{ id: string; createdAt: string; redeemedAt: string | null }[]>;
  redeemVale(input: { topicId: string; codeHash: string; participantId: string }): Promise<"redeemed" | "already">;
  participantHasVale(topicId: string, participantId: string): Promise<boolean>;
  saveTopicCivic(
    id: string,
    patch: Partial<
      Pick<
        Topic,
        | "memoryRectification"
        | "scopeNote"
        | "integrityCode"
        | "integrityIssuedAt"
        | "frozenConclusions"
        | "conclusionsAddenda"
        | "closeRequestedBy"
        | "closeRequestedAt"
        | "closeConfirmedBy"
      >
    >,
  ): Promise<Topic | null>;
  holdRejection(topicId: string, statementId: string, pending: PendingRejection): Promise<Statement | null>;
  markDecision(topicId: string, statementId: string, actor: string): Promise<Statement | null>;
  listApprovedStatements(topicId: string): Promise<Statement[]>;
  getStatement(id: string): Promise<Statement | null>;
  listVotesByParticipant(participantId: string): Promise<Vote[]>;
  upsertVote(input: {
    statementId: string;
    participantId: string;
    voteValue: VoteValue;
  }): Promise<Vote>;
  createPendingStatement(input: {
    topicId: string;
    content: string;
    participantId: string;
  }): Promise<Statement>;
  listInstitutionalTopics(): Promise<Topic[]>;
  getTopicDossier(topicId: string): Promise<TopicDossier | null>;
  getAuditLedger(topicId: string): Promise<AuditLedger | null>;
  setStatementLegalAxis(topicId: string, statementId: string, legalAxis: LegalAxis | null): Promise<Statement | null>;
  getMunicipalCensus(): Promise<MunicipalCensus>;
  readInstitutionProfile(): Promise<InstitutionProfile>;
  saveInstitutionProfile(input: InstitutionProfile): Promise<InstitutionProfile>;
};
