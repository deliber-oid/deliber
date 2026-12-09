import { z } from "zod";
import { sanitizeCivicText } from "@/lib/statement-text";

export const STATEMENT_MAX_LENGTH = 140;

export const statementContentSchema = z
  .string()
  .max(STATEMENT_MAX_LENGTH, "Máximo 140 caracteres.")
  .transform((value) => sanitizeCivicText(value))
  .pipe(
    z
      .string()
      .min(1, "Escribe una perspectiva.")
      .max(STATEMENT_MAX_LENGTH, "Máximo 140 caracteres."),
  );

export const proposeStatementSchema = z
  .object({
    topic_id: z.uuid(),
    content: statementContentSchema,
  })
  .strict();

export type ProposeStatementInput = z.infer<typeof proposeStatementSchema>;
