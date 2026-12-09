export const CITIZEN_NAV = [
  { href: "/inicio", label: "Inicio", icon: "inicio" },
  { href: "/consultas", label: "Consultas", icon: "consultas" },
  { href: "/estadisticas", label: "Estadísticas", icon: "estadisticas" },
  { href: "/funcionamiento", label: "Funcionamiento", icon: "funcionamiento" },
] as const;

export const CITIZEN_VISTAS = ["informacion", "deliberar", "acuerdos", "informe"] as const;

export type CitizenVista = (typeof CITIZEN_VISTAS)[number];

export function citizenVista(value: string | undefined): CitizenVista {
  if (value === "deliberar" || value === "acuerdos" || value === "informe" || value === "informacion") {
    return value;
  }
  return "informacion";
}

export function citizenSectionHref(id: string, vista: CitizenVista): string {
  if (vista === "informacion") return `/consultas/${id}`;
  return `/consultas/${id}?vista=${vista}`;
}

export function isCitizenNavActive(pathname: string, href: string): boolean {
  if (href === "/inicio") return pathname === "/inicio";
  if (href === "/consultas") return pathname === "/consultas";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function citizenPageTitle(pathname: string): string {
  if (pathname === "/inicio") return "Inicio";
  if (pathname === "/consultas") return "Consultas";
  if (pathname.startsWith("/estadisticas")) return "Estadísticas";
  if (pathname.startsWith("/funcionamiento")) return "Funcionamiento";
  if (pathname.startsWith("/perfil")) return "Perfil";
  if (pathname.startsWith("/ajustes")) return "Ajustes";
  return "Inicio";
}

export function citizenCrumb(pathname: string): string {
  if (pathname === "/inicio") return "Inicio";
  if (pathname === "/consultas") return "Consultas";
  if (pathname.startsWith("/consultas/") || pathname.startsWith("/topic/")) return "Consultas / Expediente";
  if (pathname.startsWith("/estadisticas")) return "Estadísticas";
  if (pathname.startsWith("/funcionamiento")) return "Funcionamiento";
  if (pathname.startsWith("/perfil")) return "Perfil";
  if (pathname.startsWith("/ajustes")) return "Ajustes";
  return "Inicio";
}
