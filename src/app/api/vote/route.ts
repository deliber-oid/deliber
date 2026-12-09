import { NextResponse } from "next/server";
import { castVoteSchema } from "@/schemas/vote";
import { readDissociatedJson } from "@/server/auth/dissociation";
import { apiError } from "@/server/http";
import { ServiceError } from "@/server/errors";
import { castVote } from "@/server/services/votes";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const parsed = castVoteSchema.safeParse(await readDissociatedJson(request));
    if (!parsed.success) {
      throw new ServiceError("Datos de voto no válidos.", 400);
    }
    const vote = await castVote(parsed.data);
    return NextResponse.json({ ok: true, vote });
  } catch (error) {
    return apiError(error);
  }
}
