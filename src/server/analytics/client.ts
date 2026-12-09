import {
  insightsSchema,
  pointsSchema,
  summarySchema,
  type AnalyticsInsights,
  type AnalyticsPoint,
  type AnalyticsSummary,
} from "@/schemas/analytics";

export type AnalyticsResult =
  | { status: "ready"; summary: AnalyticsSummary; points: AnalyticsPoint[]; insights: AnalyticsInsights }
  | { status: "insufficient"; message: string }
  | { status: "unavailable"; message: string }
  | { status: "missing"; message: string };

function analyticsBase(): string {
  return (process.env.ANALYTICS_URL || "http://127.0.0.1:8000").replace(/\/$/, "");
}

function detailMessage(body: unknown, fallback: string): string {
  if (typeof body === "object" && body !== null && "detail" in body) {
    const detail = (body as { detail: unknown }).detail;
    if (typeof detail === "string" && detail.trim()) return detail;
  }
  return fallback;
}

export async function loadTopicAnalytics(topicId: string): Promise<AnalyticsResult> {
  const base = analyticsBase();
  const paths = ["summary", "visualization", "insights"] as const;

  let responses: Response[];
  try {
    responses = await Promise.all(
      paths.map((path) =>
        fetch(`${base}/analytics/${topicId}/${path}`, {
          cache: "no-store",
          signal: AbortSignal.timeout(8000),
        })
      )
    );
  } catch {
    return {
      status: "unavailable",
      message: "El servicio analítico no responde. No se emite un informe con grupos inventados.",
    };
  }

  if (responses.some((response) => response.status === 404)) {
    return { status: "missing", message: "La consulta no consta en el servicio analítico." };
  }

  if (responses.some((response) => response.status === 422)) {
    const failed = responses.find((response) => response.status === 422);
    const body = await failed?.json().catch(() => null);
    return {
      status: "insufficient",
      message: detailMessage(
        body,
        "La muestra no alcanza el mínimo para agrupar opiniones (menos de 10 participantes, menos de 3 afirmaciones o varianza nula)."
      ),
    };
  }

  if (responses.some((response) => !response.ok)) {
    return {
      status: "unavailable",
      message: "El servicio analítico ha devuelto un error. No se emite un informe con grupos inventados.",
    };
  }

  try {
    const [summaryBody, pointsBody, insightsBody] = await Promise.all(responses.map((response) => response.json()));
    return {
      status: "ready",
      summary: summarySchema.parse(summaryBody),
      points: pointsSchema.parse(pointsBody),
      insights: insightsSchema.parse(insightsBody),
    };
  } catch {
    return {
      status: "unavailable",
      message: "La respuesta del servicio analítico no tiene el formato esperado.",
    };
  }
}
