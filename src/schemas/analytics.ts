import { z } from "zod";

export const clusterSupportSchema = z.object({
  cluster_id: z.number().int().min(0).max(4),
  participants: z.number().int().nonnegative(),
  voters: z.number().int().nonnegative(),
  agree_ratio: z.number(),
  disagree_ratio: z.number(),
  abstain_ratio: z.number(),
  mean_vote: z.number(),
});

export const summarySchema = z.object({
  topic_id: z.uuid(),
  participants: z.number().int().nonnegative(),
  votes: z.number().int().nonnegative(),
  clusters: z.number().int().min(2).max(5),
  explained_variance_percent: z.number(),
  component_variance_percent: z.tuple([z.number(), z.number()]),
  bridge_agree_threshold: z.number().gt(0).lte(1).optional(),
});

export const pointSchema = z.object({
  participant_id: z.uuid(),
  x: z.number(),
  y: z.number(),
  cluster_id: z.number().int().min(0).max(4),
});

export const bridgeSchema = z.object({
  statement_id: z.uuid(),
  content: z.string(),
  weighted_support: z.number(),
  support_by_cluster: z.array(clusterSupportSchema),
});

export const conflictSchema = z.object({
  statement_id: z.uuid(),
  content: z.string(),
  divergence: z.number(),
  polarized: z.boolean(),
  support_by_cluster: z.array(clusterSupportSchema),
});

export const insightsSchema = z.object({
  bridges: z.array(bridgeSchema),
  conflicts: z.array(conflictSchema),
  neutrals: z.array(
    z.object({
      statement_id: z.uuid(),
      content: z.string(),
      abstain_ratio: z.number(),
      max_axis_correlation: z.number(),
    })
  ),
});

export const pointsSchema = z.array(pointSchema);

export type AnalyticsSummary = z.infer<typeof summarySchema>;
export type AnalyticsPoint = z.infer<typeof pointSchema>;
export type AnalyticsInsights = z.infer<typeof insightsSchema>;
export type ClusterSupport = z.infer<typeof clusterSupportSchema>;
export type BridgeInsight = z.infer<typeof bridgeSchema>;
export type ConflictInsight = z.infer<typeof conflictSchema>;
