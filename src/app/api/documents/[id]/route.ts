import { NextResponse } from "next/server";
import { inlineContentDisposition } from "@/server/documents/files";
import { apiError } from "@/server/http";
import { readTopicDocument } from "@/server/services/documents";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const { document, bytes } = await readTopicDocument(id);
    const type = document.mimeType === "text/plain" ? "text/plain; charset=utf-8" : document.mimeType;
    return new NextResponse(new Uint8Array(bytes), {
      headers: {
        "Content-Type": type,
        "Content-Disposition": inlineContentDisposition(document.fileName),
        "Content-Length": String(bytes.length),
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    return apiError(error);
  }
}
