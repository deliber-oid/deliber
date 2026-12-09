import type { RejectionReason } from "@/types/domain";

export const REJECTION_REASONS: { value: RejectionReason; label: string }[] = [
  { value: "offensive", label: "Contenido ofensivo o denigrante" },
  { value: "duplicate", label: "Propuesta duplicada" },
  { value: "out_of_competence", label: "Ajena a las competencias del Ayuntamiento" },
];

export function rejectionReasonLabel(reason: RejectionReason | null): string {
  return REJECTION_REASONS.find((item) => item.value === reason)?.label ?? "Sin motivo";
}
