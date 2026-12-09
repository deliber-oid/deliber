import { z } from "zod";
import { emptyCivicBriefing } from "@/lib/civic-briefing";

export const adminLoginSchema = z.object({
  key: z.string().min(1).max(200),
});

export const legalAxisSchema = z.enum(["problem", "necessity", "objectives", "alternatives"]);

export const legalAxisBodySchema = z.object({
  legalAxis: legalAxisSchema,
});

export const rejectionReasonSchema = z.enum(["offensive", "duplicate", "out_of_competence"]);

export const moderationSchema = z.discriminatedUnion("decision", [
  z.object({
    decision: z.literal("approve"),
    legalAxis: legalAxisSchema,
  }),
  z.object({
    decision: z.literal("reject"),
    reason: rejectionReasonSchema,
  }),
]);

export type ModerationInput = z.infer<typeof moderationSchema>;

const optionalHttpUrl = z
  .string()
  .trim()
  .max(500, "El enlace es demasiado largo.")
  .refine((value) => value === "" || /^https?:\/\/\S+$/i.test(value), "Usa un enlace http o https.");

const wallTimeSchema = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, "Indica fecha y hora.")
  .refine((value) => {
    const [year, month, day] = value.slice(0, 10).split("-").map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
  }, "Usa una fecha válida.");

const memorySectionSchema = z.string().trim().min(1, "Este apartado es obligatorio.").max(4000, "El apartado es demasiado largo.");

const briefingText = z.string().trim().max(4000, "El apartado es demasiado largo.");

export const civicBriefingSchema = z.object({
  summary: briefingText,
  measures: briefingText,
  strengths: briefingText,
  weaknesses: briefingText,
  affected: briefingText,
  impact: briefingText,
  calendar: briefingText,
  legalBasis: briefingText,
});

export type CivicBriefingInput = z.infer<typeof civicBriefingSchema>;

const argumentList = z
  .array(z.string().trim().min(1).max(280, "Cada punto admite 280 caracteres."))
  .max(8, "Máximo 8 puntos.");

export const statementAnalysisSchema = z.object({
  pointsFor: argumentList,
  pointsAgainst: argumentList,
});

export const legalMemorySchema = z.object({
  problem: memorySectionSchema,
  necessity: memorySectionSchema,
  objectives: memorySectionSchema,
  alternatives: memorySectionSchema,
});

export type LegalMemoryInput = z.infer<typeof legalMemorySchema>;

export const topicMetadataSchema = z
  .object({
    fileNumber: z
      .string()
      .trim()
      .min(1, "Indica el número de expediente.")
      .max(80, "El número de expediente es demasiado largo."),
    department: z
      .string()
      .trim()
      .min(1, "Indica el órgano o la concejalía convocante.")
      .max(160, "La concejalía es demasiado larga."),
    title: z.string().trim().min(1, "Indica el título de la norma.").max(180, "El título es demasiado largo."),
    description: z
      .string()
      .trim()
      .min(1, "Indica el contexto de la consulta.")
      .max(4000, "La descripción es demasiado larga."),
    resolutionUrl: optionalHttpUrl,
    briefing: civicBriefingSchema.optional().default(emptyCivicBriefing()),
    opensAt: wallTimeSchema,
    closesAt: wallTimeSchema,
  })
  .refine((value) => value.closesAt >= value.opensAt, {
    message: "El cierre oficial no puede ser anterior a la apertura.",
    path: ["closesAt"],
  });

export type TopicMetadataInput = z.infer<typeof topicMetadataSchema>;

export const topicStatusChangeSchema = z.object({
  status: z.enum(["active", "closed"]),
  actorName: z.string().trim().max(80).optional(),
});

export const institutionSettingsSchema = z.object({
  officialName: z
    .string()
    .trim()
    .min(1, "Indica la denominación oficial del ayuntamiento.")
    .max(180, "La denominación es demasiado larga."),
  coatOfArmsUrl: optionalHttpUrl,
  electronicOfficeUrl: optionalHttpUrl,
  registryUrl: optionalHttpUrl,
  privacyText: z.string().trim().max(8000, "El texto de privacidad es demasiado largo."),
});

export type InstitutionSettingsInput = z.infer<typeof institutionSettingsSchema>;

export const analystNoteSchema = z.object({
  note: z.string().trim().max(2000, "La valoración es demasiado larga."),
});

export const technicalConclusionsSchema = z.object({
  text: z.string().trim().max(8000, "Las conclusiones son demasiado largas."),
});

export const seedStatementSchema = z.object({
  content: z.string().trim().min(1, "Escribe la afirmación.").max(140, "Máximo 140 caracteres."),
  legalAxis: legalAxisSchema,
  context: z.string().trim().max(200, "El contexto admite 200 caracteres.").optional().default(""),
  pointsFor: argumentList.optional().default([]),
  pointsAgainst: argumentList.optional().default([]),
});

export const rectificationSchema = z.object({
  text: z.string().trim().max(2000, "La rectificación es demasiado larga."),
});

export const scopeNoteSchema = z.object({
  text: z.string().trim().max(2000, "La nota de alcance es demasiado larga."),
});
