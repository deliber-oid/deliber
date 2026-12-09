import type { Statement } from "@/types/domain";

export type DispatchProgress = {
  voted: number;
  total: number;
};

export type DispatchResult = {
  statement: Statement | null;
  progress: DispatchProgress;
};

function moderatedAt(statement: Statement): number | null {
  if (!statement.decidedAt) return null;
  const time = Date.parse(statement.decidedAt);
  return Number.isFinite(time) ? time : null;
}

/**
 * La moderación reciente sale primero, para que una afirmación recién aprobada
 * entre en la muestra antes de quedar detrás de las que ya circulan.
 * Sin decisión de moderación, se conserva el orden del expediente.
 */
export function compareForDispatch(a: Statement, b: Statement): number {
  const left = moderatedAt(a);
  const right = moderatedAt(b);
  if (left !== null && right !== null && left !== right) return right - left;
  if (left !== null && right === null) return -1;
  if (left === null && right !== null) return 1;
  return a.orderIndex - b.orderIndex || a.id.localeCompare(b.id);
}

export function resolvePendingStatement(
  statements: readonly Statement[],
  votedStatementIds: ReadonlySet<string>,
): DispatchResult {
  const approved = statements.filter((statement) => statement.status === "approved");
  const pending = approved
    .filter((statement) => !votedStatementIds.has(statement.id))
    .sort(compareForDispatch);
  const voted = approved.reduce(
    (count, statement) => count + (votedStatementIds.has(statement.id) ? 1 : 0),
    0,
  );

  return {
    statement: pending[0] ?? null,
    progress: { voted, total: approved.length },
  };
}
