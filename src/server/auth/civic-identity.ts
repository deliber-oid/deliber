import { timingSafeEqual } from "node:crypto";
import { headers } from "next/headers";
import { sha256Hex } from "@/lib/hash";
import { isLocalDevelopmentHost } from "@/lib/local-dev-access";
import { requireAdministrator, requireCitizenSession } from "@/server/auth/access";
import { assertDissociatedHash } from "@/server/auth/dissociation";
import { ServiceError } from "@/server/errors";

/**
 * La persona es la que entra con Cl@ve o con certificado electrónico.
 * El censo guarda el resumen del sujeto, no el documento ni un nombre escrito a mano.
 * En el servidor de desarrollo local no se pide identificación: la sesión del navegador es esa persona.
 */
export type CivicPerson = {
  subjectHash: string;
  method: "clave" | "certificate" | "local-dev";
};

function sameSecret(proof: string | null, secret: string): boolean {
  if (!proof) return false;
  const left = Buffer.from(proof);
  const right = Buffer.from(secret);
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

type Gate =
  | { ok: true; method: "clave" | "certificate"; subject: string }
  | { ok: false; reason: "unconfigured" | "missing" | "territory" };

function readGate(headerStore: Headers): Gate {
  const secret = process.env.IDENTITY_GATEWAY_SECRET?.trim();
  const expectedTerritory = process.env.INSTITUTION_TERRITORY_CODE?.trim();
  if (!secret || !expectedTerritory) return { ok: false, reason: "unconfigured" };
  if (!sameSecret(headerStore.get("x-agora-gateway-proof"), secret)) return { ok: false, reason: "missing" };
  const method = headerStore.get("x-agora-identity-method");
  const subject = headerStore.get("x-agora-identity-subject")?.trim();
  const territory = headerStore.get("x-agora-identity-territory")?.trim();
  if ((method !== "clave" && method !== "certificate") || !subject) return { ok: false, reason: "missing" };
  if (territory !== expectedTerritory) return { ok: false, reason: "territory" };
  return { ok: true, method, subject };
}

export async function requireCivicPerson(): Promise<CivicPerson> {
  const headerStore = await headers();
  if (isLocalDevelopmentHost(headerStore.get("host"))) {
    const { sessionId } = await requireCitizenSession();
    const subjectHash = await sha256Hex(sessionId);
    assertDissociatedHash(subjectHash);
    return { subjectHash, method: "local-dev" };
  }

  const gate = readGate(headerStore);
  if (!gate.ok) {
    if (gate.reason === "unconfigured") {
      throw new ServiceError(
        "La participación con Cl@ve o certificado todavía no está conectada en este servidor.",
        503,
      );
    }
    if (gate.reason === "territory") {
      throw new ServiceError("Esta consulta corresponde a otro municipio, comunidad o territorio.", 403);
    }
    throw new ServiceError("Para participar hay que entrar con Cl@ve o con certificado electrónico.", 401);
  }

  const subjectHash = await sha256Hex(`${gate.method}:${gate.subject}`);
  assertDissociatedHash(subjectHash);
  return { subjectHash, method: gate.method };
}

/** Quien administra es la persona de la sesión institucional, no un nombre tecleado. */
export async function requireOfficerLabel(): Promise<string> {
  await requireAdministrator();
  const gate = readGate(await headers());
  if (gate.ok && gate.method === "clave") return "Cl@ve";
  if (gate.ok && gate.method === "certificate") return "Certificado electrónico";
  return "Administración";
}
