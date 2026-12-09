import { NextResponse } from "next/server";
import { ServiceError } from "@/server/errors";

function isMissingSchema(error: unknown): boolean {
  if (typeof error !== "object" || error === null || !("code" in error)) return false;
  const code = String((error as { code?: string }).code);
  return code === "42P01" || code === "42703" || code === "PGRST204" || code === "PGRST205";
}

export function apiError(error: unknown) {
  if (error instanceof ServiceError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }
  console.error(error);
  if (isMissingSchema(error)) {
    return NextResponse.json(
      { error: "Falta aplicar las migraciones de supabase/migrations." },
      { status: 503 }
    );
  }
  return NextResponse.json(
    { error: "No se ha podido completar la operación." },
    { status: 500 }
  );
}

export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new ServiceError("Cuerpo inválido.", 400);
  }
}
