import { cookies, headers } from "next/headers";
import { isLocalDevelopmentHost } from "@/lib/local-dev-access";
import { ADMIN_COOKIE, isAdminToken, readSessionIdFromToken, SESSION_COOKIE } from "@/lib/session";
import { ServiceError } from "@/server/errors";
import { ROLES, type Role } from "@/server/auth/roles";

export type AdministratorAccess = {
  role: typeof ROLES.administrator;
};

export type CitizenAccess = {
  role: typeof ROLES.citizen;
  sessionId: string;
};

/**
 * Resuelve el perfil de la petición.
 * Fuera de localhost hace falta la cookie institucional firmada.
 * En el servidor de desarrollo, localhost entra como administrador sin cookie.
 * El ciudadano usa exclusivamente el identificador anónimo de sesión: la cookie
 * institucional no se reutiliza como identidad de voto o propuesta.
 */
export async function resolveRole(): Promise<Role> {
  if (await isAdministrator()) return ROLES.administrator;
  return ROLES.citizen;
}

export async function isAdministrator(): Promise<boolean> {
  if (isLocalDevelopmentHost((await headers()).get("host"))) return true;
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!token) return false;
  return isAdminToken(token);
}

export async function requireAdministrator(): Promise<AdministratorAccess> {
  if (!(await isAdministrator())) {
    throw new ServiceError("No autorizado.", 401);
  }
  return { role: ROLES.administrator };
}

export async function requireCitizenSession(): Promise<CitizenAccess> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const sessionId = token ? await readSessionIdFromToken(token) : null;
  if (!sessionId) {
    throw new ServiceError("Sesión no disponible.", 401);
  }
  return { role: ROLES.citizen, sessionId };
}
