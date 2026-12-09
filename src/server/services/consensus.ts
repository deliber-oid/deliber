import type { BridgeInsight } from "@/schemas/analytics";
import { buildClusterProfiles, type ClusterProfile } from "@/lib/cluster-profiles";
import { MIN_CLUSTER_PARTICIPANTS, MIN_PUBLIC_PARTICIPANTS, sampleAllowsClustering } from "@/lib/sample-threshold";
import { ServiceError } from "@/server/errors";
import { getRepository } from "@/server/repositories";
import { loadTopicAnalytics, type AnalyticsResult } from "@/server/analytics/client";
import { getVisibleTopic } from "@/server/services/topics";

const TRANSVERSAL_AGREE = 0.65;

const INSUFFICIENT_MESSAGE =
  "La muestra no alcanza la masa crítica de 10 participantes con votos cruzados. La gráfica de grupos permanece inhabilitada. Los acuerdos se publicarán de forma automática en cuanto se alcance esa masa crítica de datos.";

const NONE_MESSAGE =
  "Con la participación registrada, ninguna afirmación supera el 65 % de acuerdo en todos los grupos detectados.";

const UNAVAILABLE_MESSAGE =
  "Los acuerdos provisionales aparecerán cuando el cálculo disponga de una muestra. Hasta entonces no se muestra ningún consenso.";

export type BridgeAgreement = {
  id: string;
  content: string;
  supportPercent: number;
};

export type CitizenGroupPoint = {
  x: number;
  y: number;
  clusterId: number;
};

export type CitizenGroups =
  | { enabled: false }
  | { enabled: true; points: CitizenGroupPoint[]; profiles: ClusterProfile[] };

export type VoteDistribution = {
  id: string;
  content: string;
  agree: number;
  disagree: number;
  abstain: number;
};

export type ProvisionalConsensus = {
  sampleSize: number;
  distribution: VoteDistribution[];
} & (
  | { status: "ready"; statements: BridgeAgreement[]; groups: CitizenGroups }
  | { status: "insufficient"; message: string; groups: { enabled: false } }
  | { status: "none"; message: string; groups: CitizenGroups }
  | { status: "unavailable"; message: string; groups: { enabled: false } }
);

const GROUPS_OFF = { enabled: false } as const;

function supportPercent(ratio: number): number {
  const percent = Math.round(ratio * 1000) / 10;
  return Math.min(100, Math.max(0, percent));
}

function citizenGroups(analytics: Extract<AnalyticsResult, { status: "ready" }>): CitizenGroups {
  if (analytics.summary.participants < MIN_PUBLIC_PARTICIPANTS || analytics.points.length === 0) {
    return GROUPS_OFF;
  }
  const classified = [...analytics.insights.bridges, ...analytics.insights.conflicts];
  return {
    enabled: true,
    points: analytics.points.map((point) => ({
      x: point.x,
      y: point.y,
      clusterId: point.cluster_id,
    })),
    profiles: buildClusterProfiles(
      analytics.points.map((point) => ({ cluster_id: point.cluster_id })),
      classified,
    ),
  };
}

function isTransversal(bridge: BridgeInsight, clusters: number): boolean {
  if (bridge.support_by_cluster.length === 0) return false;
  if (clusters > 0 && bridge.support_by_cluster.length < clusters) return false;
  return bridge.support_by_cluster.every((group) => group.agree_ratio > TRANSVERSAL_AGREE);
}

export async function readProvisionalConsensus(topicId: string): Promise<ProvisionalConsensus> {
  const topic = await getVisibleTopic(topicId);
  if (!topic) throw new ServiceError("Consulta no encontrada.", 404);

  const dossier = await getRepository().getTopicDossier(topicId);
  const approved = dossier?.statements.filter((statement) => statement.status === "approved").length ?? 0;
  const sampleSize = dossier?.voters ?? 0;
  const distribution = (dossier?.statements ?? [])
    .filter((statement) => statement.status === "approved")
    .map((statement) => {
      const tally = dossier?.tallies.find((item) => item.statementId === statement.id);
      return {
        id: statement.id,
        content: statement.content,
        agree: tally?.agree ?? 0,
        disagree: tally?.disagree ?? 0,
        abstain: tally?.abstain ?? 0,
      };
    })
    .filter((item) => item.agree + item.disagree + item.abstain > 0)
    .sort(
      (left, right) =>
        right.agree + right.disagree + right.abstain - (left.agree + left.disagree + left.abstain),
    )
    .slice(0, 5);
  const base = { sampleSize, distribution };
  if (!dossier || !sampleAllowsClustering(dossier.voters, approved)) {
    return { ...base, status: "insufficient", message: INSUFFICIENT_MESSAGE, groups: GROUPS_OFF };
  }

  const analytics = await loadTopicAnalytics(topicId);

  if (analytics.status === "insufficient" || (analytics.status === "ready" && analytics.summary.participants < MIN_CLUSTER_PARTICIPANTS)) {
    return { ...base, status: "insufficient", message: INSUFFICIENT_MESSAGE, groups: GROUPS_OFF };
  }

  if (analytics.status !== "ready") {
    return { ...base, status: "unavailable", message: UNAVAILABLE_MESSAGE, groups: GROUPS_OFF };
  }

  const groups = citizenGroups(analytics);
  const statements = analytics.insights.bridges
    .filter((bridge) => isTransversal(bridge, analytics.summary.clusters))
    .sort((left, right) => right.weighted_support - left.weighted_support)
    .map((bridge) => ({
      id: bridge.statement_id,
      content: bridge.content,
      supportPercent: supportPercent(bridge.weighted_support),
    }));

  if (statements.length === 0) {
    return { ...base, status: "none", message: NONE_MESSAGE, groups };
  }

  return { ...base, status: "ready", statements, groups };
}
