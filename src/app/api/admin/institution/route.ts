import { NextResponse } from "next/server";
import { institutionSettingsSchema } from "@/schemas/admin";
import { apiError, readJson } from "@/server/http";
import { saveInstitutionProfile } from "@/server/services/municipality";

export async function PUT(request: Request) {
  try {
    const parsed = institutionSettingsSchema.safeParse(await readJson(request));
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Revisa los datos del ayuntamiento." },
        { status: 400 }
      );
    }
    const profile = await saveInstitutionProfile(parsed.data);
    return NextResponse.json({ officialName: profile.officialName });
  } catch (error) {
    return apiError(error);
  }
}
