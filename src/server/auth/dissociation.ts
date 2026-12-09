import { ServiceError } from "@/server/errors";
import { readJson } from "@/server/http";

const PERSONAL_KEYS = new Set([
  "name",
  "nombre",
  "full_name",
  "fullname",
  "firstname",
  "lastname",
  "email",
  "correo",
  "mail",
  "e-mail",
  "user",
  "user_id",
  "userid",
  "account",
  "account_id",
  "cuenta",
  "ip",
  "ip_address",
  "ipaddress",
  "remote_addr",
  "user_agent",
  "useragent",
]);

function isPersonalKey(key: string): boolean {
  const normalized = key.toLowerCase().replace(/-/g, "_");
  return PERSONAL_KEYS.has(key.toLowerCase()) || PERSONAL_KEYS.has(normalized);
}

/** Rechaza nombres, correos, cuentas o IP en el cuerpo de un voto o una propuesta. */
export function assertNoPersonalIdentity(value: unknown): void {
  if (!value || typeof value !== "object") return;
  if (Array.isArray(value)) {
    for (const item of value) assertNoPersonalIdentity(item);
    return;
  }
  for (const [key, nested] of Object.entries(value as Record<string, unknown>)) {
    if (isPersonalKey(key)) {
      throw new ServiceError("La participación no admite datos personales.", 400);
    }
    assertNoPersonalIdentity(nested);
  }
}

const DISSOCIATED_HASH = /^[a-f0-9]{64}$/;

/** El único identificador persistible es el resumen SHA-256 de la sesión anónima. */
export function assertDissociatedHash(value: string): void {
  if (!DISSOCIATED_HASH.test(value)) {
    throw new ServiceError("Identificador de participación no válido.", 400);
  }
}

export async function readDissociatedJson(request: Request): Promise<unknown> {
  const body = await readJson(request);
  assertNoPersonalIdentity(body);
  return body;
}
