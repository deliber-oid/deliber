import { wallTimeToIso } from "@/lib/official-calendar";
import type { Statement, Topic, TopicDocument } from "@/types/domain";

export const DEMO_TOPIC_ID = "11111111-1111-4111-8111-111111111111";

const demoOpensAt = wallTimeToIso("2026-03-02T09:00") ?? "2026-03-02T08:00:00.000Z";
const demoClosesAt = wallTimeToIso("2026-06-30T23:59") ?? "2026-06-30T21:59:00.000Z";

export const demoTopic: Topic = {
  id: DEMO_TOPIC_ID,
  title: "Ordenanza de terrazas en el casco histórico",
  description:
    "Consulta pública previa sobre una futura ordenanza de terrazas. El texto todavía no está redactado: se pide opinión sobre horarios, ocupación de la acera y ruido. La participación es anónima y no forma, por sí sola, el expediente administrativo.",
  fileNumber: "EXP/2026/0142",
  department: "Área de Urbanismo",
  resolutionUrl: "",
  briefing: {
    summary:
      "Consulta previa sobre horarios, ocupación de acera y ruido de las terrazas del casco histórico. El texto de la ordenanza todavía no está redactado.",
    measures:
      "Cierre entre semana a las 23:30; ocupación máxima de la mitad del ancho peatonal; recogida del mobiliario al cerrar; silencio de la música exterior desde las 22:00; plan de ruido en terrazas grandes; freno a nuevas licencias en calles saturadas.",
    strengths: "Da una regla común donde hoy cada autorización se resuelve aparte, y protege el paso y el descanso.",
    weaknesses: "Puede reducir la actividad de noche y dejar fuera terrazas en calles muy estrechas.",
    affected: "Hostelería del casco histórico, viviendas de esas calles y quien camina por ellas.",
    impact: "Cambia el uso nocturno de la acera. No fija todavía una cifra de presupuesto municipal.",
    calendar: "La ordenanza, si se aprueba, se aplicaría en la temporada siguiente a su publicación.",
    legalBasis: "Artículo 133.1 de la Ley 39/2015. La competencia municipal de ordenación de la vía pública.",
  },
  memory: {
    problem:
      "En el casco histórico las terrazas ocupan la acera y el ruido se prolonga más allá del horario de descanso de las viviendas.",
    necessity:
      "La regulación vigente no fija un límite común de ocupación ni de horario, y cada autorización se resuelve de forma singular.",
    objectives:
      "Fijar horarios, ocupación y condiciones de mobiliario que permitan la actividad hostelera sin impedir el paso ni el descanso.",
    alternatives:
      "Cabe mantener las autorizaciones caso por caso, aprobar una ordenanza común, o exigir un plan de ruido sin crear una norma nueva.",
  },
  technicalConclusions: "",
  memoryRectification: "",
  scopeNote: "",
  integrityCode: null,
  integrityIssuedAt: null,
  frozenConclusions: null,
  conclusionsAddenda: [],
  closeRequestedBy: null,
  closeRequestedAt: null,
  closeConfirmedBy: null,
  status: "active",
  createdAt: "2026-01-15T09:00:00.000Z",
  startsOn: "2026-03-02",
  endsOn: "2026-06-30",
  opensAt: demoOpensAt,
  closesAt: demoClosesAt,
  openedAt: "2026-03-02T08:00:00.000Z",
  closedAt: null,
  updatedAt: "2026-03-02T08:00:00.000Z",
};

export const demoStatements: Statement[] = [
  {
    id: "22222222-2222-4222-8222-222222222201",
    topicId: DEMO_TOPIC_ID,
    content: "Las terrazas deberían cerrar como máximo a las 23:30 entre semana.",
    createdByParticipantId: null,
    status: "approved",
    rejectionReason: null,
    analystNote: "",
    decidedAt: null,
    decidedBy: null,
    context: "",
    pointsFor: ["Protege el descanso entre semana.", "Alinea el cierre con otras zonas residenciales."],
    pointsAgainst: ["Recorta el servicio de cenas largas.", "En verano la calle vive más tarde."],
    pendingRejection: null,
    createdAt: "2026-01-15T09:00:00.000Z",
    legalAxis: "problem",
    orderIndex: 0,
  },
  {
    id: "22222222-2222-4222-8222-222222222202",
    topicId: DEMO_TOPIC_ID,
    content: "La ocupación de la acera no debería superar la mitad del ancho peatonal.",
    createdByParticipantId: null,
    status: "approved",
    rejectionReason: null,
    analystNote: "",
    decidedAt: null,
    decidedBy: null,
    context: "",
    pointsFor: ["Deja paso a sillas de ruedas y carritos.", "La acera sigue siendo transitable."],
    pointsAgainst: ["En calles estrechas casi no cabe una terraza.", "Algunos locales perderían la mayor parte de las mesas."],
    pendingRejection: null,
    createdAt: "2026-01-15T09:00:00.000Z",
    legalAxis: "problem",
    orderIndex: 1,
  },
  {
    id: "22222222-2222-4222-8222-222222222203",
    topicId: DEMO_TOPIC_ID,
    content: "El mobiliario de terraza debería recogerse al cerrar el local.",
    createdByParticipantId: null,
    status: "approved",
    rejectionReason: null,
    analystNote: "",
    decidedAt: null,
    decidedBy: null,
    context: "",
    pointsFor: ["De noche la acera queda libre.", "Evita mobiliario abandonado."],
    pointsAgainst: ["Exige personal al cierre.", "El montaje de cada día añade coste."],
    pendingRejection: null,
    createdAt: "2026-01-15T09:00:00.000Z",
    legalAxis: "necessity",
    orderIndex: 2,
  },
  {
    id: "22222222-2222-4222-8222-222222222204",
    topicId: DEMO_TOPIC_ID,
    content: "La música en el exterior debería prohibirse a partir de las 22:00.",
    createdByParticipantId: null,
    status: "approved",
    rejectionReason: null,
    analystNote: "",
    decidedAt: null,
    decidedBy: null,
    context: "",
    pointsFor: ["Baja el ruido en las viviendas.", "El horario es fácil de comprobar."],
    pointsAgainst: ["Parte del ambiente de la terraza depende de la música.", "Un límite único no distingue calles peatonales y residenciales."],
    pendingRejection: null,
    createdAt: "2026-01-15T09:00:00.000Z",
    legalAxis: "objectives",
    orderIndex: 3,
  },
  {
    id: "22222222-2222-4222-8222-222222222205",
    topicId: DEMO_TOPIC_ID,
    content: "Las terrazas grandes deberían presentar un plan de control de ruido.",
    createdByParticipantId: null,
    status: "approved",
    rejectionReason: null,
    analystNote: "",
    decidedAt: null,
    decidedBy: null,
    context: "",
    pointsFor: ["Obliga a medir el ruido y a corregirlo.", "Concentra el control en las terrazas de más impacto."],
    pointsAgainst: ["El trámite puede ser caro.", "Si el umbral no es claro, también alcanza a locales pequeños."],
    pendingRejection: null,
    createdAt: "2026-01-15T09:00:00.000Z",
    legalAxis: "objectives",
    orderIndex: 4,
  },
  {
    id: "22222222-2222-4222-8222-222222222206",
    topicId: DEMO_TOPIC_ID,
    content: "Habría que frenar nuevas licencias si la calle ya está saturada.",
    createdByParticipantId: null,
    status: "approved",
    rejectionReason: null,
    analystNote: "",
    decidedAt: null,
    decidedBy: null,
    context: "",
    pointsFor: ["Evita calles que ya no se pueden cruzar.", "Reparte mejor la actividad por el barrio."],
    pointsAgainst: ["Cierra la puerta a negocios nuevos.", "Hace falta un criterio público de saturación."],
    pendingRejection: null,
    createdAt: "2026-01-15T09:00:00.000Z",
    legalAxis: "alternatives",
    orderIndex: 5,
  },
];

export const DEMO_DOCUMENT_ID = "33333333-3333-4333-8333-333333333301";

export const DEMO_DOCUMENT_TEXT = `Nota de lectura — Ordenanza de terrazas

Esta nota no es el texto de la norma. Resume el objeto de la consulta para poder leerlo dentro de la aplicación.

Se pregunta por seis medidas: horario de cierre entre semana, ocupación de la acera, recogida del mobiliario, música exterior, plan de ruido y límite a nuevas licencias en calles saturadas.

Cada medida se vota por separado. El análisis de puntos a favor y en contra aparece en la mesa de votación y no sustituye el criterio de quien participa.`;

export const demoDocument: TopicDocument = {
  id: DEMO_DOCUMENT_ID,
  topicId: DEMO_TOPIC_ID,
  title: "Nota de lectura de la consulta",
  fileName: "nota-terrazas.txt",
  mimeType: "text/plain; charset=utf-8",
  sizeBytes: new TextEncoder().encode(DEMO_DOCUMENT_TEXT).length,
  createdAt: "2026-01-15T09:00:00.000Z",
};
