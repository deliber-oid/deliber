import type { TopicStatus } from "@/types/domain";

export const MIN_APPROVED_STATEMENTS = 3;

/** El ciudadano solo ve trámites abiertos a participación o ya finalizados. */
export function isCitizenVisibleStatus(status: TopicStatus): boolean {
  return status === "active" || status === "closed";
}

export function topicStatusLabel(status: TopicStatus): string {
  switch (status) {
    case "draft":
      return "Borrador";
    case "active":
      return "Activa";
    case "closed":
      return "Cerrada";
  }
}
