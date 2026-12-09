import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { asVoteValue, type AuditLedger } from "@/server/audit/census";
import { emptyCivicBriefing } from "@/lib/civic-briefing";
import { dateAtMadrid } from "@/lib/official-calendar";
import { EMPTY_LEGAL_MEMORY } from "@/lib/legal-memory";
import type { ModerationInput } from "@/schemas/admin";
import type { InstitutionProfile, LegalAxis, LegalMemory, Participant, Statement, Topic, TopicDocument, TopicMetadata, TopicStatus, Vote, VoteValue } from "@/types/domain";
import { ServiceError } from "@/server/errors";
import { assertParticipationOpen } from "@/server/participation-guard";
import { DEMO_DOCUMENT_ID, DEMO_DOCUMENT_TEXT, demoDocument, demoStatements, demoTopic, DEMO_TOPIC_ID } from "@/server/seed";
import { tallyVotes } from "@/server/tallies";
import type { DeliberationRepository, SeedStatementWrite, TopicStatusPatch } from "@/server/repositories/types";

const emptyInstitution = (): InstitutionProfile => ({
  officialName: "",
  coatOfArmsUrl: "",
  electronicOfficeUrl: "",
  registryUrl: "",
  privacyText: "",
  updatedAt: null,
});

export type ParticipationVale = {
  id: string;
  topicId: string;
  codeHash: string;
  createdAt: string;
  redeemedAt: string | null;
  participantId: string | null;
};

type MemoryDb = {
  topics: Topic[];
  statements: Statement[];
  participants: Participant[];
  votes: Vote[];
  vales: ParticipationVale[];
  documents: TopicDocument[];
  institution: InstitutionProfile;
};

const globalStore = globalThis as typeof globalThis & { __agoraDb?: MemoryDb };

function hydrateLegacyTopics(store: MemoryDb) {
  for (const topic of store.topics) {
    if (!topic.updatedAt) topic.updatedAt = topic.closedAt ?? topic.openedAt ?? topic.createdAt;
    const demo = topic.id === DEMO_TOPIC_ID;
    if (topic.fileNumber === undefined || topic.department === undefined) {
      topic.fileNumber = demo ? demoTopic.fileNumber : (topic.fileNumber ?? "");
      topic.department = demo ? demoTopic.department : (topic.department ?? "");
      topic.startsOn = topic.startsOn === undefined ? (demo ? demoTopic.startsOn : null) : topic.startsOn;
      topic.endsOn = topic.endsOn === undefined ? (demo ? demoTopic.endsOn : null) : topic.endsOn;
    }
    if (topic.resolutionUrl === undefined) topic.resolutionUrl = demo ? demoTopic.resolutionUrl : "";
    if (!topic.briefing) topic.briefing = demo ? { ...demoTopic.briefing } : emptyCivicBriefing();
    if (!topic.memory) topic.memory = demo ? { ...demoTopic.memory } : { ...EMPTY_LEGAL_MEMORY };
    if (topic.technicalConclusions === undefined) topic.technicalConclusions = "";
    if (topic.memoryRectification === undefined) topic.memoryRectification = "";
    if (topic.scopeNote === undefined) topic.scopeNote = "";
    if (topic.integrityCode === undefined) topic.integrityCode = null;
    if (topic.integrityIssuedAt === undefined) topic.integrityIssuedAt = null;
    if (topic.frozenConclusions === undefined) topic.frozenConclusions = null;
    if (!topic.conclusionsAddenda) topic.conclusionsAddenda = [];
    if (topic.closeRequestedBy === undefined) topic.closeRequestedBy = null;
    if (topic.closeRequestedAt === undefined) topic.closeRequestedAt = null;
    if (topic.closeConfirmedBy === undefined) topic.closeConfirmedBy = null;
    if (!topic.opensAt) topic.opensAt = demo ? demoTopic.opensAt : topic.startsOn ? dateAtMadrid(topic.startsOn, false) : null;
    if (!topic.closesAt) topic.closesAt = demo ? demoTopic.closesAt : topic.endsOn ? dateAtMadrid(topic.endsOn, true) : null;
  }
}

function hydrateLegacyStatements(store: MemoryDb) {
  for (const statement of store.statements) {
    if (!statement.createdAt) statement.createdAt = "2026-01-15T09:00:00.000Z";
    if (statement.rejectionReason === undefined) statement.rejectionReason = null;
    if (statement.analystNote === undefined) statement.analystNote = "";
    if (statement.decidedAt === undefined) statement.decidedAt = null;
    if (statement.decidedBy === undefined) statement.decidedBy = null;
    if (statement.context === undefined) statement.context = "";
    const seeded = demoStatements.find((item) => item.id === statement.id);
    if (!statement.pointsFor) statement.pointsFor = seeded?.pointsFor ?? [];
    if (!statement.pointsAgainst) statement.pointsAgainst = seeded?.pointsAgainst ?? [];
    if (statement.pendingRejection === undefined) statement.pendingRejection = null;
  }
}

function ensureDemoDocumentFile() {
  const directory = path.join(process.cwd(), "data", "topic-documents");
  mkdirSync(directory, { recursive: true });
  writeFileSync(path.join(directory, DEMO_DOCUMENT_ID), DEMO_DOCUMENT_TEXT, "utf8");
}

function db(): MemoryDb {
  if (!globalStore.__agoraDb) {
    globalStore.__agoraDb = {
      topics: [{ ...demoTopic, briefing: { ...demoTopic.briefing }, memory: { ...demoTopic.memory } }],
      statements: demoStatements.map((statement) => ({
        ...statement,
        pointsFor: [...statement.pointsFor],
        pointsAgainst: [...statement.pointsAgainst],
      })),
      participants: [],
      votes: [],
      vales: [],
      documents: [{ ...demoDocument }],
      institution: emptyInstitution(),
    };
  }
  hydrateLegacyTopics(globalStore.__agoraDb);
  hydrateLegacyStatements(globalStore.__agoraDb);
  if (!globalStore.__agoraDb.institution) globalStore.__agoraDb.institution = emptyInstitution();
  if (!globalStore.__agoraDb.vales) globalStore.__agoraDb.vales = [];
  if (!globalStore.__agoraDb.documents) {
    globalStore.__agoraDb.documents = [{ ...demoDocument }];
  }
  if (globalStore.__agoraDb.documents.some((document) => document.id === DEMO_DOCUMENT_ID)) {
    ensureDemoDocumentFile();
  }
  return globalStore.__agoraDb;
}

function touch(topic: Topic) {
  topic.updatedAt = new Date().toISOString();
}

function touchById(topicId: string) {
  const topic = db().topics.find((item) => item.id === topicId);
  if (topic) touch(topic);
}

function applyStatus(topic: Topic, patch: TopicStatusPatch) {
  topic.status = patch.status;
  if (patch.status === "active") topic.openedAt = patch.openedAt;
  if (patch.status === "closed") topic.closedAt = patch.closedAt;
  touch(topic);
}

function applyMetadata(topic: Topic, input: TopicMetadata) {
  topic.fileNumber = input.fileNumber;
  topic.department = input.department;
  topic.title = input.title;
  topic.description = input.description;
  topic.resolutionUrl = input.resolutionUrl;
  topic.briefing = { ...input.briefing };
  topic.startsOn = input.startsOn;
  topic.endsOn = input.endsOn;
  topic.opensAt = input.opensAt;
  topic.closesAt = input.closesAt;
  touch(topic);
}

function byOrder(a: Statement, b: Statement): number {
  return a.orderIndex - b.orderIndex || a.id.localeCompare(b.id);
}

export function createMemoryRepository(): DeliberationRepository {
  return {
    async listTopicsByStatus(status: TopicStatus) {
      return db()
        .topics.filter((topic) => topic.status === status)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    },

    async listAdminTopics() {
      const store = db();
      return store.topics
        .slice()
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .map((topic) => ({
          topic,
          participants: store.participants.filter((participant) => participant.topicId === topic.id).length,
          approvedStatements: store.statements.filter(
            (statement) => statement.topicId === topic.id && statement.status === "approved"
          ).length,
        }));
    },

    async getTopic(id: string) {
      return db().topics.find((topic) => topic.id === id) ?? null;
    },

    async createTopic(input: TopicMetadata) {
      const created: Topic = {
        id: crypto.randomUUID(),
        fileNumber: input.fileNumber,
        department: input.department,
        title: input.title,
        description: input.description,
        resolutionUrl: input.resolutionUrl,
        briefing: { ...input.briefing },
        memory: { ...EMPTY_LEGAL_MEMORY },
        technicalConclusions: "",
        memoryRectification: "",
        scopeNote: "",
        integrityCode: null,
        integrityIssuedAt: null,
        frozenConclusions: null,
        conclusionsAddenda: [],
        closeRequestedBy: null,
        closeRequestedAt: null,
        closeConfirmedBy: null,
        status: "draft",
        createdAt: new Date().toISOString(),
        startsOn: input.startsOn,
        endsOn: input.endsOn,
        opensAt: input.opensAt,
        closesAt: input.closesAt,
        openedAt: null,
        closedAt: null,
        updatedAt: new Date().toISOString(),
      };
      db().topics.push(created);
      return created;
    },

    async updateTopic(id: string, input: TopicMetadata) {
      const topic = db().topics.find((item) => item.id === id);
      if (!topic) return null;
      applyMetadata(topic, input);
      return topic;
    },

    async updateLegalMemory(id: string, memory: LegalMemory) {
      const topic = db().topics.find((item) => item.id === id);
      if (!topic) return null;
      topic.memory = { ...memory };
      touch(topic);
      return topic;
    },

    async updateSeedStatement(topicId: string, statementId: string, input: SeedStatementWrite) {
      const statement = db().statements.find((item) => item.id === statementId && item.topicId === topicId);
      if (!statement || statement.createdByParticipantId) return null;
      statement.content = input.content;
      statement.legalAxis = input.legalAxis;
      statement.context = input.context;
      statement.pointsFor = [...input.pointsFor];
      statement.pointsAgainst = [...input.pointsAgainst];
      touchById(topicId);
      return statement;
    },

    async saveTechnicalConclusions(id: string, text: string) {
      const topic = db().topics.find((item) => item.id === id);
      if (!topic) return null;
      topic.technicalConclusions = text;
      touch(topic);
      return topic;
    },

    async saveStatementNote(topicId: string, statementId: string, note: string) {
      const statement = db().statements.find((item) => item.id === statementId && item.topicId === topicId);
      if (!statement) return null;
      statement.analystNote = note;
      touchById(topicId);
      return statement;
    },

    async updateTopicStatus(id: string, patch: TopicStatusPatch) {
      const topic = db().topics.find((item) => item.id === id);
      if (!topic) return null;
      applyStatus(topic, patch);
      return topic;
    },

    async countApprovedStatements(topicId: string) {
      return db().statements.filter(
        (statement) => statement.topicId === topicId && statement.status === "approved"
      ).length;
    },

    async createApprovedStatement(input: {
      topicId: string;
      content: string;
      legalAxis: LegalAxis;
      context?: string;
      pointsFor?: string[];
      pointsAgainst?: string[];
    }) {
      const store = db();
      const topic = store.topics.find((item) => item.id === input.topicId);
      if (!topic) return null;
      const orderIndex =
        store.statements
          .filter((statement) => statement.topicId === input.topicId)
          .reduce((max, statement) => Math.max(max, statement.orderIndex), -1) + 1;
      const created: Statement = {
        id: crypto.randomUUID(),
        topicId: input.topicId,
        content: input.content,
        createdByParticipantId: null,
        status: "approved",
        legalAxis: input.legalAxis,
        rejectionReason: null,
        analystNote: "",
        decidedAt: null,
        decidedBy: null,
        context: input.context ?? "",
        pointsFor: [...(input.pointsFor ?? [])],
        pointsAgainst: [...(input.pointsAgainst ?? [])],
        pendingRejection: null,
        createdAt: new Date().toISOString(),
        orderIndex,
      };
      store.statements.push(created);
      touch(topic);
      return created;
    },

    async moderateStatement(topicId: string, statementId: string, decision: ModerationInput) {
      const statement = db().statements.find((item) => item.id === statementId && item.topicId === topicId);
      if (!statement || !statement.createdByParticipantId || statement.status !== "pending_moderation") return null;
      statement.decidedAt = new Date().toISOString();
      if (decision.decision === "approve") {
        statement.status = "approved";
        statement.legalAxis = decision.legalAxis;
        statement.rejectionReason = null;
      } else {
        statement.status = "rejected";
        statement.legalAxis = null;
        statement.rejectionReason = decision.reason;
      }
      touchById(topicId);
      return statement;
    },

    async deleteUnvotedStatement(topicId: string, statementId: string) {
      const store = db();
      const statement = store.statements.find((item) => item.id === statementId && item.topicId === topicId);
      if (!statement) return false;
      if (store.votes.some((vote) => vote.statementId === statementId)) return false;
      store.statements = store.statements.filter((item) => item.id !== statementId);
      touchById(topicId);
      return true;
    },

    async getOrCreateParticipant(topicId: string, sessionTokenHash: string) {
      const store = db();
      const existing = store.participants.find(
        (participant) =>
          participant.topicId === topicId && participant.sessionTokenHash === sessionTokenHash
      );
      if (existing) return existing;
      const created: Participant = {
        id: crypto.randomUUID(),
        topicId,
        sessionTokenHash,
        createdAt: new Date().toISOString(),
      };
      store.participants.push(created);
      return created;
    },

    async listApprovedStatements(topicId: string) {
      return db()
        .statements.filter((statement) => statement.topicId === topicId && statement.status === "approved")
        .sort(byOrder);
    },

    async getStatement(id: string) {
      return db().statements.find((statement) => statement.id === id) ?? null;
    },

    async listVotesByParticipant(participantId: string) {
      return db().votes.filter((vote) => vote.participantId === participantId);
    },

    async upsertVote(input: { statementId: string; participantId: string; voteValue: VoteValue }) {
      const store = db();
      const statement = store.statements.find((item) => item.id === input.statementId) ?? null;
      if (!statement || statement.status !== "approved") {
        throw new ServiceError(
          statement ? "Esta afirmación no admite votos." : "Afirmación no disponible.",
          statement ? 409 : 404,
        );
      }
      const topic = store.topics.find((item) => item.id === statement.topicId) ?? null;
      assertParticipationOpen(topic);
      if (input.voteValue !== -1 && input.voteValue !== 0 && input.voteValue !== 1) {
        throw new ServiceError("Valor de voto no válido.", 400);
      }

      const index = store.votes.findIndex(
        (vote) => vote.statementId === input.statementId && vote.participantId === input.participantId,
      );
      if (index >= 0) {
        const updated: Vote = { ...store.votes[index], voteValue: input.voteValue };
        store.votes[index] = updated;
        return updated;
      }
      const created: Vote = {
        id: crypto.randomUUID(),
        statementId: input.statementId,
        participantId: input.participantId,
        voteValue: input.voteValue,
        createdAt: new Date().toISOString(),
      };
      store.votes.push(created);
      return created;
    },

    async createPendingStatement(input: { topicId: string; content: string; participantId: string }) {
      const store = db();
      const topic = store.topics.find((item) => item.id === input.topicId) ?? null;
      assertParticipationOpen(topic);
      const orderIndex =
        store.statements
          .filter((statement) => statement.topicId === input.topicId)
          .reduce((max, statement) => Math.max(max, statement.orderIndex), -1) + 1;
      const created: Statement = {
        id: crypto.randomUUID(),
        topicId: input.topicId,
        content: input.content,
        createdByParticipantId: input.participantId,
        status: "pending_moderation",
        legalAxis: null,
        rejectionReason: null,
        analystNote: "",
        decidedAt: null,
        decidedBy: null,
        context: "",
        pointsFor: [],
        pointsAgainst: [],
        pendingRejection: null,
        createdAt: new Date().toISOString(),
        orderIndex,
      };
      store.statements.push(created);
      return created;
    },

    async listInstitutionalTopics() {
      return db()
        .topics.filter((topic) => topic.status !== "draft")
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    },

    async getTopicDossier(topicId: string) {
      const topic = db().topics.find((item) => item.id === topicId) ?? null;
      if (!topic) return null;
      const statements = db()
        .statements.filter((statement) => statement.topicId === topicId)
        .sort(byOrder);
      const approvedIds = new Set(
        statements.filter((statement) => statement.status === "approved").map((statement) => statement.id)
      );
      const votes = db().votes.filter((vote) => approvedIds.has(vote.statementId));
      return {
        topic,
        statements,
        tallies: tallyVotes(votes.map((vote) => ({ statementId: vote.statementId, voteValue: vote.voteValue }))),
        sessions: db().participants.filter((participant) => participant.topicId === topicId).length,
        voters: new Set(votes.map((vote) => vote.participantId)).size,
        voteCount: votes.length,
      };
    },

    async getAuditLedger(topicId: string): Promise<AuditLedger | null> {
      const store = db();
      const topic = store.topics.find((item) => item.id === topicId);
      if (!topic) return null;
      const statements = store.statements.filter((statement) => statement.topicId === topicId);
      const byStatement = new Map(statements.map((statement) => [statement.id, statement]));
      const participants = store.participants.filter((participant) => participant.topicId === topicId);
      const byParticipant = new Map(participants.map((participant) => [participant.id, participant.sessionTokenHash]));
      const votes = store.votes.flatMap((vote) => {
        const statement = byStatement.get(vote.statementId);
        if (!statement || statement.status !== "approved") return [];
        return [
          {
            createdAt: vote.createdAt,
            participantHash: byParticipant.get(vote.participantId) ?? "",
            statementId: statement.id,
            content: statement.content,
            legalAxis: statement.legalAxis,
            voteValue: asVoteValue(vote.voteValue),
          },
        ];
      });
      return {
        participantHashes: participants.map((participant) => participant.sessionTokenHash),
        votes,
      };
    },

    async setStatementLegalAxis(topicId: string, statementId: string, legalAxis: LegalAxis | null) {
      const statement = db().statements.find((item) => item.id === statementId && item.topicId === topicId);
      if (!statement) return null;
      statement.legalAxis = legalAxis;
      const topic = db().topics.find((item) => item.id === topicId);
      if (topic) touch(topic);
      return statement;
    },

    async getMunicipalCensus() {
      const store = db();
      return {
        blindCensus: new Set(store.participants.map((participant) => participant.sessionTokenHash)).size,
        votes: store.votes.length,
        pendingProposals: store.statements.filter(
          (statement) => statement.status === "pending_moderation" && statement.createdByParticipantId
        ).length,
      };
    },

    async readInstitutionProfile() {
      return { ...db().institution };
    },

    async findParticipant(topicId: string, sessionTokenHash: string) {
      return (
        db().participants.find(
          (participant) => participant.topicId === topicId && participant.sessionTokenHash === sessionTokenHash,
        ) ?? null
      );
    },

    async issueVales(topicId: string, codeHashes: string[]) {
      const now = new Date().toISOString();
      for (const codeHash of codeHashes) {
        db().vales.push({
          id: crypto.randomUUID(),
          topicId,
          codeHash,
          createdAt: now,
          redeemedAt: null,
          participantId: null,
        });
      }
    },

    async listVales(topicId: string) {
      return db()
        .vales.filter((vale) => vale.topicId === topicId)
        .map((vale) => ({ id: vale.id, createdAt: vale.createdAt, redeemedAt: vale.redeemedAt }));
    },

    async redeemVale(input: { topicId: string; codeHash: string; participantId: string }) {
      const store = db();
      const vale = store.vales.find((item) => item.topicId === input.topicId && item.codeHash === input.codeHash);
      if (!vale) throw new ServiceError("Ese vale no corresponde a esta consulta.", 404);
      const owned = store.vales.find(
        (item) => item.topicId === input.topicId && item.participantId === input.participantId && item.id !== vale.id,
      );
      if (owned) throw new ServiceError("Esta sesión ya ha canjeado un vale.", 409);
      if (vale.participantId && vale.participantId !== input.participantId) {
        throw new ServiceError("Ese vale ya se ha usado.", 409);
      }
      if (vale.participantId === input.participantId) return "already" as const;
      vale.participantId = input.participantId;
      vale.redeemedAt = new Date().toISOString();
      return "redeemed" as const;
    },

    async participantHasVale(topicId: string, participantId: string) {
      return db().vales.some((vale) => vale.topicId === topicId && vale.participantId === participantId);
    },

    async saveTopicCivic(id, patch) {
      const topic = db().topics.find((item) => item.id === id);
      if (!topic) return null;
      Object.assign(topic, patch);
      touch(topic);
      return topic;
    },

    async holdRejection(topicId, statementId, pending) {
      const statement = db().statements.find((item) => item.id === statementId && item.topicId === topicId);
      if (!statement || statement.status !== "pending_moderation") return null;
      statement.pendingRejection = pending;
      touchById(topicId);
      return statement;
    },

    async markDecision(topicId, statementId, actor) {
      const statement = db().statements.find((item) => item.id === statementId && item.topicId === topicId);
      if (!statement) return null;
      statement.decidedBy = actor;
      statement.pendingRejection = null;
      return statement;
    },

    async updateStatementAnalysis(topicId, statementId, input) {
      const statement = db().statements.find((item) => item.id === statementId && item.topicId === topicId);
      if (!statement || statement.status !== "approved") return null;
      statement.pointsFor = [...input.pointsFor];
      statement.pointsAgainst = [...input.pointsAgainst];
      touchById(topicId);
      return statement;
    },

    async updateCivicBriefing(id, briefing) {
      const topic = db().topics.find((item) => item.id === id);
      if (!topic) return null;
      topic.briefing = { ...briefing };
      touch(topic);
      return topic;
    },

    async listTopicDocuments(topicId) {
      return db()
        .documents.filter((document) => document.topicId === topicId)
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    },

    async getTopicDocument(id) {
      return db().documents.find((document) => document.id === id) ?? null;
    },

    async addTopicDocument(input) {
      const created: TopicDocument = {
        id: input.id,
        topicId: input.topicId,
        title: input.title,
        fileName: input.fileName,
        mimeType: input.mimeType,
        sizeBytes: input.sizeBytes,
        createdAt: new Date().toISOString(),
      };
      db().documents.push(created);
      touchById(input.topicId);
      return created;
    },

    async deleteTopicDocument(topicId, documentId) {
      const store = db();
      const index = store.documents.findIndex((document) => document.id === documentId && document.topicId === topicId);
      if (index < 0) return false;
      store.documents.splice(index, 1);
      touchById(topicId);
      return true;
    },

    async saveInstitutionProfile(input: InstitutionProfile) {
      const saved: InstitutionProfile = { ...input, updatedAt: new Date().toISOString() };
      db().institution = saved;
      return { ...saved };
    },
  };
}
