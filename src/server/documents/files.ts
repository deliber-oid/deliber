import { promises as fs } from "node:fs";
import path from "node:path";

const SAFE_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function documentPath(id: string): string {
  if (!SAFE_ID.test(id)) {
    throw new Error("Identificador de documento no válido.");
  }
  return path.join(process.cwd(), "data", "topic-documents", id);
}

export async function writeDocumentFile(id: string, bytes: Buffer): Promise<void> {
  const target = documentPath(id);
  await fs.mkdir(path.dirname(target), { recursive: true });
  await fs.writeFile(target, bytes);
}

export async function readDocumentFile(id: string): Promise<Buffer> {
  return fs.readFile(documentPath(id));
}

export async function removeDocumentFile(id: string): Promise<void> {
  await fs.rm(documentPath(id), { force: true });
}

export function inlineContentDisposition(fileName: string): string {
  const fallback = fileName.replace(/[^\w.\- ]+/g, "_").replace(/"/g, "").slice(0, 120) || "documento";
  return `inline; filename="${fallback}"; filename*=UTF-8''${encodeURIComponent(fileName)}`;
}
