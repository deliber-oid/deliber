import type { LegalAxis, LegalMemory } from "@/types/domain";

export const LEGAL_MEMORY_SECTIONS: { key: LegalAxis; code: "A" | "B" | "C" | "D"; title: string }[] = [
  { key: "problem", code: "A", title: "Problemas que se pretenden solucionar con la iniciativa" },
  { key: "necessity", code: "B", title: "Necesidad y oportunidad de la aprobación de la norma" },
  { key: "objectives", code: "C", title: "Objetivos regulatorios previstos" },
  { key: "alternatives", code: "D", title: "Posibles soluciones alternativas regulatorias y no regulatorias" },
];

export const EMPTY_LEGAL_MEMORY: LegalMemory = {
  problem: "",
  necessity: "",
  objectives: "",
  alternatives: "",
};

export function isLegalMemoryComplete(memory: LegalMemory | null | undefined): boolean {
  if (!memory) return false;
  return LEGAL_MEMORY_SECTIONS.every((section) => memory[section.key].trim().length > 0);
}

export function missingMemorySections(memory: LegalMemory | null | undefined) {
  if (!memory) return LEGAL_MEMORY_SECTIONS;
  return LEGAL_MEMORY_SECTIONS.filter((section) => memory[section.key].trim().length === 0);
}
