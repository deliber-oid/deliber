export const MIN_CLUSTER_PARTICIPANTS = 10;
export const MIN_PUBLIC_PARTICIPANTS = 30;
export const MIN_CLUSTER_STATEMENTS = 3;

export function sampleAllowsClustering(participants: number, approvedStatements: number): boolean {
  return participants >= MIN_CLUSTER_PARTICIPANTS && approvedStatements >= MIN_CLUSTER_STATEMENTS;
}

export function insufficientSampleMessage(participants: number, approvedStatements: number): string {
  return `La muestra es insuficiente para segmentar grupos de opinión. Hacen falta al menos ${MIN_CLUSTER_PARTICIPANTS} participantes con votos cruzados y ${MIN_CLUSTER_STATEMENTS} afirmaciones. Ahora hay ${participants} participantes y ${approvedStatements} afirmaciones aprobadas. No se proyectan datos incompletos.`;
}
