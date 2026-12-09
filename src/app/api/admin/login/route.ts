import { NextResponse } from "next/server";
import { adminKeyConfigured, adminKeyMatches } from "@/lib/admin-key";
import { ADMIN_COOKIE, adminCookieOptions, signAdminToken } from "@/lib/session";
import { adminLoginSchema } from "@/schemas/admin";
import { apiError, readJson } from "@/server/http";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    if (!adminKeyConfigured()) {
      return NextResponse.json(
        { error: "Configura ADMIN_ACCESS_KEY antes de abrir el panel." },
        { status: 503 }
      );
    }
    const parsed = adminLoginSchema.safeParse(await readJson(request));
    if (!parsed.success || !adminKeyMatches(parsed.data.key)) {
      return NextResponse.json({ error: "Clave incorrecta." }, { status: 401 });
    }
    const response = NextResponse.json({ ok: true });
    response.cookies.set(ADMIN_COOKIE, await signAdminToken(), adminCookieOptions());
    return response;
  } catch (error) {
    return apiError(error);
  }
}
