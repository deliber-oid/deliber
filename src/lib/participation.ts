/** Votos observados sobre el cuestionario aprobado. No es un porcentaje del padrón. */
export function questionnaireCompletion(voters: number, approvedStatements: number, votes: number): number | null {
  if (voters <= 0 || approvedStatements <= 0) return null;
  return votes / (voters * approvedStatements);
}

export function formatRatio(value: number | null): string {
  if (value === null || !Number.isFinite(value)) return "Sin base";
  return `${(value * 100).toLocaleString("es-ES", { maximumFractionDigits: 1, minimumFractionDigits: 1 })} %`;
}
