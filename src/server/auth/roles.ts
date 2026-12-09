export const ROLES = {
  administrator: "administrator",
  citizen: "citizen",
} as const;

export type Role = (typeof ROLES)[keyof typeof ROLES];

/** Vista pública de consultas. Destino cuando un ciudadano pide una ruta de gestión. */
export const PUBLIC_CONSULTATIONS_PATH = "/consultas";
