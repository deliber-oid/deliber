import type { StatementTally } from "@/types/domain";

export function tallyVotes(rows: { statementId: string; voteValue: number }[]): StatementTally[] {
  const byStatement = new Map<string, StatementTally>();
  for (const row of rows) {
    const current = byStatement.get(row.statementId) ?? {
      statementId: row.statementId,
      agree: 0,
      disagree: 0,
      abstain: 0,
    };
    if (row.voteValue === 1) current.agree += 1;
    else if (row.voteValue === -1) current.disagree += 1;
    else if (row.voteValue === 0) current.abstain += 1;
    byStatement.set(row.statementId, current);
  }
  return [...byStatement.values()];
}
