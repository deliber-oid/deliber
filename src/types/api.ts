export type StatementDto = {
  id: string;
  content: string;
  order_index: number;
  context?: string;
  points_for: string[];
  points_against: string[];
};

export type ProgressDto = {
  voted: number;
  total: number;
};

export type NextStatementResponse = {
  statement: StatementDto | null;
  progress: ProgressDto;
};

export type VoteResponse = {
  ok: true;
  vote: {
    id: string;
    statement_id: string;
    vote_value: -1 | 0 | 1;
  };
};

export type ProposeStatementResponse = {
  ok: true;
  statement: {
    id: string;
    status: "pending_moderation";
  };
};

export type ApiErrorResponse = {
  error: string;
};
