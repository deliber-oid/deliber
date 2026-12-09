import { topicIdSchema } from "@/schemas/topic";
import { requireAdministrator } from "@/server/auth/access";
import { removeDocumentFile, readDocumentFile, writeDocumentFile } from "@/server/documents/files";
import { ServiceError } from "@/server/errors";
import { getRepository } from "@/server/repositories";
import type { TopicDocument } from "@/types/domain";

const MAX_BYTES = 8 * 1024 * 1024;
const MAX_DOCUMENTS = 15;

const MIME_BY_EXTENSION: Record<string, string> = {
  pdf: "application/pdf",
  txt: "text/plain",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
};

function resolveMime(fileName: string, reported: string): string | null {
  const extension = fileName.split(".").pop()?.toLowerCase() ?? "";
  const expected = MIME_BY_EXTENSION[extension];
  if (!expected) return null;
  const clean = reported.split(";")[0]?.trim().toLowerCase() ?? "";
  if (clean === expected || clean === "application/octet-stream" || clean === "" || clean === "image/jpg") {
    return expected;
  }
  return null;
}

function safeFileName(fileName: string): string {
  const base = fileName.split(/[/\\]/).pop()?.trim() ?? "";
  const cleaned = base.replace(/[^\w.\- ()áéíóúüñÁÉÍÓÚÜÑ]+/g, "_").slice(0, 240);
  return cleaned || "documento";
}

export async function listTopicDocuments(topicId: string): Promise<TopicDocument[]> {
  if (!topicIdSchema.safeParse(topicId).success) return [];
  return getRepository().listTopicDocuments(topicId);
}

export async function uploadTopicDocument(topicId: string, title: string, file: File): Promise<TopicDocument> {
  await requireAdministrator();
  if (!topicIdSchema.safeParse(topicId).success) {
    throw new ServiceError("Consulta no válida.", 400);
  }
  const cleanTitle = title.trim();
  if (!cleanTitle || cleanTitle.length > 180) {
    throw new ServiceError("Indica un título de hasta 180 caracteres.", 400);
  }
  const repo = getRepository();
  const topic = await repo.getTopic(topicId);
  if (!topic) throw new ServiceError("Consulta no encontrada.", 404);
  if (topic.status === "closed") {
    throw new ServiceError("El trámite está cerrado: ya no se añaden documentos.", 409);
  }
  const existing = await repo.listTopicDocuments(topicId);
  if (existing.length >= MAX_DOCUMENTS) {
    throw new ServiceError("Este expediente ya tiene el máximo de 15 documentos.", 409);
  }
  const mimeType = resolveMime(file.name, file.type);
  if (!mimeType) {
    throw new ServiceError("Solo se admiten PDF, texto plano, PNG, JPEG o WebP.", 400);
  }
  const bytes = Buffer.from(await file.arrayBuffer());
  if (bytes.length === 0) throw new ServiceError("El archivo está vacío.", 400);
  if (bytes.length > MAX_BYTES) throw new ServiceError("El archivo supera los 8 MB.", 400);

  const id = crypto.randomUUID();
  await writeDocumentFile(id, bytes);
  try {
    return await repo.addTopicDocument({
      id,
      topicId,
      title: cleanTitle,
      fileName: safeFileName(file.name),
      mimeType,
      sizeBytes: bytes.length,
    });
  } catch (error) {
    await removeDocumentFile(id);
    throw error;
  }
}

export async function removeTopicDocument(topicId: string, documentId: string): Promise<void> {
  await requireAdministrator();
  if (!topicIdSchema.safeParse(topicId).success || !topicIdSchema.safeParse(documentId).success) {
    throw new ServiceError("Identificador no válido.", 400);
  }
  const repo = getRepository();
  const topic = await repo.getTopic(topicId);
  if (!topic) throw new ServiceError("Consulta no encontrada.", 404);
  if (topic.status === "closed") {
    throw new ServiceError("El trámite está cerrado: los documentos ya no se retiran.", 409);
  }
  const removed = await repo.deleteTopicDocument(topicId, documentId);
  if (!removed) throw new ServiceError("Documento no encontrado.", 404);
  await removeDocumentFile(documentId);
}

export async function readTopicDocument(id: string): Promise<{ document: TopicDocument; bytes: Buffer }> {
  if (!topicIdSchema.safeParse(id).success) {
    throw new ServiceError("Documento no encontrado.", 404);
  }
  const repo = getRepository();
  const document = await repo.getTopicDocument(id);
  if (!document) throw new ServiceError("Documento no encontrado.", 404);
  const topic = await repo.getTopic(document.topicId);
  if (!topic || topic.status === "draft") {
    await requireAdministrator();
  }
  if (!topic) throw new ServiceError("Documento no encontrado.", 404);
  try {
    const bytes = await readDocumentFile(document.id);
    return { document, bytes };
  } catch {
    throw new ServiceError("No se ha podido abrir el archivo.", 404);
  }
}
