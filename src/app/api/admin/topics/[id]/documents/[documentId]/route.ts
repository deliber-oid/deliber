import { NextResponse } from "next/server";
import { apiError } from "@/server/http";
import { removeTopicDocument } from "@/server/services/documents";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string; documentId: string }> },
) {
  try {
    const { id, documentId } = await context.params;
    await removeTopicDocument(id, documentId);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return apiError(error);
  }
}
