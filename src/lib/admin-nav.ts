export type ExpedienteNav = {
  id: string;
  fileNumber: string;
  title: string;
};

export const GLOBAL_NAV = [
  { href: "/admin", label: "Inicio", icon: "inicio" },
  { href: "/admin/consultas", label: "Consultas", icon: "consultas" },
  { href: "/admin/estadisticas", label: "Estadísticas", icon: "estadisticas" },
  { href: "/admin/entidad", label: "Entidad", icon: "entidad" },
] as const;

export const EXPEDIENTE_SECTIONS = [
  { label: "General", suffix: "" },
  { label: "Memoria", suffix: "/memoria" },
  { label: "Documentación", suffix: "/documentacion" },
  { label: "Afirmaciones", suffix: "/semilla" },
  { label: "Moderación", suffix: "/moderacion" },
  { label: "Grupos", suffix: "/mapa" },
  { label: "Consensos", suffix: "/consensos" },
  { label: "Informe", suffix: "/informe" },
  { label: "Auditoría", suffix: "/auditoria" },
] as const;

export function isGlobalNavActive(pathname: string, href: string): boolean {
  if (href === "/admin") return pathname === "/admin";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function expedienteHref(topicId: string, suffix: string): string {
  return `/admin/topics/${topicId}${suffix}`;
}

export function isExpedienteSectionActive(pathname: string, topicId: string, suffix: string): boolean {
  const href = expedienteHref(topicId, suffix);
  if (!suffix) return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function adminPageTitle(pathname: string): string {
  if (pathname === "/admin") return "Inicio";
  if (pathname.startsWith("/admin/consultas/nueva")) return "Nuevo expediente";
  if (pathname.startsWith("/admin/consultas")) return "Consultas";
  if (pathname.startsWith("/admin/estadisticas")) return "Estadísticas";
  if (pathname.startsWith("/admin/entidad")) return "Entidad";
  if (pathname.startsWith("/admin/ajustes")) return "Ajustes";
  if (pathname.startsWith("/admin/perfil")) return "Perfil";
  const section = EXPEDIENTE_SECTIONS.find((item) => item.suffix && pathname.includes(item.suffix));
  if (pathname.startsWith("/admin/topics/")) return section?.label ?? "General";
  return "Inicio";
}

export function adminCrumb(pathname: string): string {
  if (pathname === "/admin") return "Inicio";
  if (pathname.startsWith("/admin/consultas/nueva")) return "Consultas / Nuevo expediente";
  if (pathname.startsWith("/admin/consultas")) return "Consultas";
  if (pathname.startsWith("/admin/estadisticas")) return "Estadísticas";
  if (pathname.startsWith("/admin/entidad")) return "Entidad";
  if (pathname.startsWith("/admin/ajustes")) return "Ajustes";
  if (pathname.startsWith("/admin/perfil")) return "Perfil";
  const section = EXPEDIENTE_SECTIONS.find((item) => item.suffix && pathname.includes(item.suffix));
  if (pathname.startsWith("/admin/topics/")) return section ? `Expediente / ${section.label}` : "Expediente / General";
  return "Inicio";
}
