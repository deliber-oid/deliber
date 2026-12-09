export const CIVIC_BRIEFING_FIELDS = [
  {
    key: "summary",
    label: "Resumen",
    hint: "Qué se consulta y por qué, en un texto que se pueda leer de un vistazo.",
  },
  {
    key: "measures",
    label: "Medidas concretas",
    hint: "Las medidas que se van a votar, descritas una a una y sin ambigüedad.",
  },
  {
    key: "strengths",
    label: "Puntos fuertes",
    hint: "Qué problema aborda bien la propuesta y qué mejora cabe esperar.",
  },
  {
    key: "weaknesses",
    label: "Puntos débiles",
    hint: "Costes, riesgos, exclusiones o efectos no deseados.",
  },
  {
    key: "affected",
    label: "A quién afecta",
    hint: "Vecinos, comercios, colectivos, calles o servicios concernidos.",
  },
  {
    key: "impact",
    label: "Impacto previsto",
    hint: "Efectos sobre el día a día, el espacio público o el presupuesto.",
  },
  {
    key: "calendar",
    label: "Calendario de aplicación",
    hint: "Cuándo entraría en vigor y si hay fases o periodos de prueba.",
  },
  {
    key: "legalBasis",
    label: "Fundamento",
    hint: "Normas, acuerdos o planes en los que se apoya el trámite.",
  },
] as const;

export type CivicBriefingKey = (typeof CIVIC_BRIEFING_FIELDS)[number]["key"];

export type CivicBriefing = Record<CivicBriefingKey, string>;

export function emptyCivicBriefing(): CivicBriefing {
  return {
    summary: "",
    measures: "",
    strengths: "",
    weaknesses: "",
    affected: "",
    impact: "",
    calendar: "",
    legalBasis: "",
  };
}

export function normalizeCivicBriefing(value: unknown): CivicBriefing {
  const source = value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  const briefing = emptyCivicBriefing();
  for (const field of CIVIC_BRIEFING_FIELDS) {
    const raw = source[field.key];
    briefing[field.key] = typeof raw === "string" ? raw : "";
  }
  return briefing;
}

export function briefingHasContent(briefing: CivicBriefing): boolean {
  return CIVIC_BRIEFING_FIELDS.some((field) => briefing[field.key].trim().length > 0);
}
