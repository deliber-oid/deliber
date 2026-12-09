const LOOPBACK_HOSTS = new Set(["localhost", "127.0.0.1", "::1"]);

function hostnameOf(host: string): string {
  const value = host.trim().toLowerCase();
  if (value.startsWith("[")) {
    const end = value.indexOf("]");
    return end === -1 ? value : value.slice(1, end);
  }
  return value.replace(/:\d+$/, "");
}

/**
 * Acceso de desarrollo sin clave ni cookie.
 * Solo el servidor de desarrollo y solo el bucle local.
 * En producción no se abre, aunque el host diga localhost.
 */
export function isLocalDevelopmentHost(host: string | null | undefined): boolean {
  if (process.env.NODE_ENV === "production") return false;
  if (!host) return false;
  return LOOPBACK_HOSTS.has(hostnameOf(host));
}
