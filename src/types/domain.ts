import type { CivicBriefing } from "@/lib/civic-briefing";

export type { CivicBriefing } from "@/lib/civic-briefing";

export type TopicStatus = "draft" | "active" | "closed";
export type StatementStatus = "approved" | "pending_moderation" | "rejected";
export type RejectionReason = "offensive" | "duplicate" | "out_of_competence";
export type LegalAxis = "problem" | "necessity" | "objectives" | "alternatives";
export type VoteValue = -1 | 0 | 1;

export type LegalMemory = {
  problem: string;
  necessity: string;
  objectives: string;
  alternatives: string;
};

export type ConclusionsAddendum = {
  at: string;
  text: string;
};

export type PendingRejection = {
  reason: RejectionReason;
  requestedBy: string;
};

export type Topic = {
  id: string;
  fileNumber: string;
  department: string;
  title: string;
  description: string;
  resolutionUrl: string;
  briefing: CivicBriefing;
  memory: LegalMemory;
  technicalConclusions: string;
  memoryRectification: string;
  scopeNote: string;
  integrityCode: string | null;
  integrityIssuedAt: string | null;
  frozenConclusions: string | null;
  conclusionsAddenda: ConclusionsAddendum[];
  closeRequestedBy: string | null;
  closeRequestedAt: string | null;
  closeConfirmedBy: string | null;
  status: TopicStatus;
  createdAt: string;
  startsOn: string | null;
  endsOn: string | null;
  opensAt: string | null;
  closesAt: string | null;
  openedAt: string | null;
  closedAt: string | null;
  updatedAt: string;
};

export type TopicMetadata = {
  fileNumber: string;
  department: string;
  title: string;
  description: string;
  resolutionUrl: string;
  briefing: CivicBriefing;
  startsOn: string;
  endsOn: string;
  opensAt: string;
  closesAt: string;
};

export type AdminTopicSummary = {
  topic: Topic;
  participants: number;
  approvedStatements: number;
};

export type Statement = {
  id: string;
  topicId: string;
  content: string;
  createdByParticipantId: string | null;
  status: StatementStatus;
  legalAxis: LegalAxis | null;
  rejectionReason: RejectionReason | null;
  analystNote: string;
  decidedAt: string | null;
  decidedBy: string | null;
  context: string;
  pointsFor: string[];
  pointsAgainst: string[];
  pendingRejection: PendingRejection | null;
  createdAt: string;
  orderIndex: number;
};

export type StatementTally = {
  statementId: string;
  agree: number;
  disagree: number;
  abstain: number;
};

export type TopicDossier = {
  topic: Topic;
  statements: Statement[];
  tallies: StatementTally[];
  sessions: number;
  voters: number;
  voteCount: number;
};

export type Participant = {
  id: string;
  topicId: string;
  sessionTokenHash: string;
  createdAt: string;
};

export type TopicDocument = {
  id: string;
  topicId: string;
  title: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  createdAt: string;
};

export type Vote = {
  id: string;
  statementId: string;
  participantId: string;
  voteValue: VoteValue;
  createdAt: string;
};

export type MunicipalCensus = {
  blindCensus: number;
  votes: number;
  pendingProposals: number;
};

export type InstitutionProfile = {
  officialName: string;
  coatOfArmsUrl: string;
  electronicOfficeUrl: string;
  registryUrl: string;
  privacyText: string;
  updatedAt: string | null;
};
