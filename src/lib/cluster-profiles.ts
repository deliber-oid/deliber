export const CLUSTER_COLORS = ["#2a1c38", "#7a4cae", "#3b82f6", "#8b5cf6", "#f59e0b"] as const;

type Support = {
  cluster_id: number;
  agree_ratio: number;
};

type ClassifiedStatement = {
  content: string;
  support_by_cluster: Support[];
};

export type ClusterProfile = {
  clusterId: number;
  size: number;
  color: string;
  traits: string[];
};

export function clusterColor(clusterId: number): string {
  return CLUSTER_COLORS[clusterId] ?? CLUSTER_COLORS[0];
}

export function buildClusterProfiles(
  points: { cluster_id: number }[],
  statements: ClassifiedStatement[]
): ClusterProfile[] {
  const sizes = new Map<number, number>();
  for (const point of points) {
    sizes.set(point.cluster_id, (sizes.get(point.cluster_id) ?? 0) + 1);
  }

  return [...sizes.keys()]
    .sort((left, right) => left - right)
    .map((clusterId) => {
      const ranked = statements
        .map((statement) => {
          const own = statement.support_by_cluster.find((item) => item.cluster_id === clusterId);
          const others = statement.support_by_cluster.filter((item) => item.cluster_id !== clusterId);
          if (!own || others.length === 0) return null;
          const otherMean = others.reduce((sum, item) => sum + item.agree_ratio, 0) / others.length;
          return {
            content: statement.content,
            agree: own.agree_ratio,
            delta: own.agree_ratio - otherMean,
          };
        })
        .filter((item): item is { content: string; agree: number; delta: number } => item !== null)
        .sort((left, right) => right.delta - left.delta);

      const traits = ranked
        .filter((item) => item.delta >= 0.15 && item.agree >= 0.5)
        .slice(0, 2)
        .map((item) => `${Math.round(item.agree * 100)} % de acuerdo: ${item.content}`);

      return {
        clusterId,
        size: sizes.get(clusterId) ?? 0,
        color: clusterColor(clusterId),
        traits,
      };
    });
}
