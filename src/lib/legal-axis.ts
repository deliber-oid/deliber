import { LEGAL_MEMORY_SECTIONS } from "@/lib/legal-memory";
import type { LegalAxis } from "@/types/domain";

export const LEGAL_AXIS_OPTIONS: { value: LegalAxis; label: string; article: string }[] = LEGAL_MEMORY_SECTIONS.map(
  (section) => ({
    value: section.key,
    label: section.title,
    article: `Apartado ${section.code}`,
  }),
);

export function legalAxisLabel(axis: LegalAxis | null): string {
  return LEGAL_AXIS_OPTIONS.find((option) => option.value === axis)?.label ?? "Sin encuadre";
}

export function uncoveredLegalAxes(
  statements: { status: "approved" | "pending_moderation" | "rejected"; legalAxis: LegalAxis | null }[],
) {
  const covered = new Set(
    statements.filter((statement) => statement.status === "approved" && statement.legalAxis).map((statement) => statement.legalAxis),
  );
  return LEGAL_AXIS_OPTIONS.filter((option) => !covered.has(option.value));
}
