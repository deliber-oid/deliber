import { z } from "zod";

export const voteValueSchema = z.union([z.literal(-1), z.literal(0), z.literal(1)]);

export const castVoteSchema = z
  .object({
    statement_id: z.uuid(),
    vote_value: voteValueSchema,
  })
  .strict();

export type CastVoteInput = z.infer<typeof castVoteSchema>;
