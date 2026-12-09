import { CIVIC_BRIEFING_FIELDS } from "@/lib/civic-briefing";
import { LEGAL_MEMORY_SECTIONS } from "@/lib/legal-memory";
import type { LegalMemory, Topic, TopicDocument } from "@/types/domain";

export const CIVIC_GUARANTEES =
  "Cada persona entra con Cl@ve o con certificado electrónico. Si su municipio, comunidad o territorio es el de esta consulta, su participación cuenta una sola vez y puede cambiar cualquier respuesta hasta el cierre del plazo. En el censo se conserva el resumen irreversible de esa identidad, no el documento ni un nombre escrito aparte. La base legal del trámite es el artículo 133.1 de la Ley 39/2015, y el tratamiento se limita a lo previsto en el artículo 5 del Reglamento (UE) 2016/679.";

/** Rótulos de la ficha previa. El texto sale de los cuatro ejes de la memoria. */
export const PRIOR_BRIEFING_AXES: { key: keyof LegalMemory; heading: string }[] = [
  { key: "problem", heading: "Diagnóstico del problema municipal que motiva la actuación" },
  { key: "necessity", heading: "Justificación de la necesidad y oportunidad de intervenir normativamente" },
  { key: "objectives", heading: "Fines y objetivos perseguidos por el órgano promotor" },
  { key: "alternatives", heading: "Soluciones y medidas alternativas inicialmente contempladas" },
];

export type PublicDocument = {
  id: string;
  title: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
};

export type PriorBriefing = {
  id: string;
  title: string;
  department: string;
  fileNumber: string;
  opensAt: string | null;
  closesAt: string | null;
  resolutionUrl: string;
  axes: { key: keyof LegalMemory; heading: string; article: string; text: string }[];
  dossier: { key: string; heading: string; text: string }[];
  documents: PublicDocument[];
  guarantees: string;
  rectification: string;
};

export function buildPriorBriefing(topic: Topic, documents: TopicDocument[] = []): PriorBriefing {
  return {
    id: topic.id,
    title: topic.title,
    department: topic.department,
    fileNumber: topic.fileNumber,
    opensAt: topic.opensAt,
    closesAt: topic.closesAt,
    resolutionUrl: topic.resolutionUrl.trim(),
    dossier: CIVIC_BRIEFING_FIELDS.map((field) => ({
      key: field.key,
      heading: field.label,
      text: topic.briefing?.[field.key]?.trim() ?? "",
    })),
    documents: documents.map((document) => ({
      id: document.id,
      title: document.title,
      fileName: document.fileName,
      mimeType: document.mimeType,
      sizeBytes: document.sizeBytes,
    })),
    axes: PRIOR_BRIEFING_AXES.map((axis) => {
      const section = LEGAL_MEMORY_SECTIONS.find((item) => item.key === axis.key);
      return {
        key: axis.key,
        heading: axis.heading,
        article: section ? `Artículo 133.1.${section.code.toLowerCase()} LPAC` : "Artículo 133.1 LPAC",
        text: topic.memory?.[axis.key]?.trim() ?? "",
      };
    }),
    guarantees: CIVIC_GUARANTEES,
    rectification: topic.memoryRectification.trim(),
  };
}
