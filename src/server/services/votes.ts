import { assertNoPersonalIdentity } from "@/server/auth/dissociation";
import { resolvePendingStatement } from "@/server/deliberation/dispatch";
import { ServiceError } from "@/server/errors";
import { assertParticipationOpen } from "@/server/participation-guard";
import { getRepository } from "@/server/repositories";
import { assertReadingAccepted } from "@/server/services/briefing";
import { settleTopic } from "@/server/services/civic";
import { requireParticipant, requireTopic } from "@/server/services/participants";
import type { CastVoteInput } from "@/schemas/vote";
import type { NextStatementResponse, VoteResponse } from "@/types/api";
import type { VoteValue } from "@/types/domain";

function assertVoteValue(value: number): asserts value is VoteValue {
  if (value !== -1 && value !== 0 && value !== 1) {
    throw new ServiceError("Valor de voto no válido.", 400);
  }
}

export async function getNextStatement(topicId: string): Promise<NextStatementResponse> {
  const topic = await settleTopic(await requireTopic(topicId));
  assertParticipationOpen(topic);
  await assertReadingAccepted(topicId);

  const participant = await requireParticipant(topicId);
  const repo = getRepository();
  const statements = await repo.listApprovedStatements(topicId);
  const votes = await repo.listVotesByParticipant(participant.id);
  const pending = resolvePendingStatement(
    statements,
    new Set(votes.map((vote) => vote.statementId)),
  );

  return {
    statement: pending.statement
      ? {
          id: pending.statement.id,
          content: pending.statement.content,
          order_index: pending.statement.orderIndex,
          context: pending.statement.context,
          points_for: pending.statement.pointsFor,
          points_against: pending.statement.pointsAgainst,
        }
      : null,
    progress: pending.progress,
  };
}

export async function castVote(input: CastVoteInput): Promise<VoteResponse["vote"]> {
  assertNoPersonalIdentity(input);
  const repo = getRepository();
  const statement = await repo.getStatement(input.statement_id);
  if (!statement || statement.status !== "approved") {
    throw new ServiceError("Afirmación no disponible.", 404);
  }

  const topic = await settleTopic(await requireTopic(statement.topicId));
  assertParticipationOpen(topic);
  await assertReadingAccepted(statement.topicId);

  const participant = await requireParticipant(statement.topicId);
  assertVoteValue(input.vote_value);
  const vote = await repo.upsertVote({
    statementId: statement.id,
    participantId: participant.id,
    voteValue: input.vote_value,
  });

  return {
    id: vote.id,
    statement_id: vote.statementId,
    vote_value: vote.voteValue,
  };
}

export async function listOwnVotes(topicId: string) {
  const topic = await settleTopic(await requireTopic(topicId));
  assertParticipationOpen(topic);
  await assertReadingAccepted(topicId);
  const participant = await requireParticipant(topicId);
  const repo = getRepository();
  const [statements, votes] = await Promise.all([
    repo.listApprovedStatements(topicId),
    repo.listVotesByParticipant(participant.id),
  ]);
  const byStatement = new Map(votes.map((vote) => [vote.statementId, vote.voteValue]));
  return statements
    .filter((statement) => byStatement.has(statement.id))
    .map((statement) => ({
      id: statement.id,
      content: statement.content,
      voteValue: byStatement.get(statement.id) ?? 0,
    }));
}
