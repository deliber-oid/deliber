import { NextResponse } from "next/server";
import { topicMetadataSchema } from "@/schemas/admin";
import { createDraftTopic } from "@/server/services/admin-topics";
import { apiError, readJson } from "@/server/http";

export async function POST(request: Request) {
  try {
    const parsed = topicMetadataSchema.safeParse(await readJson(request));
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Revisa los datos del expediente." },
        { status: 400 }
      );
    }
    const topic = await createDraftTopic(parsed.data);
    return NextResponse.json({ id: topic.id }, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
