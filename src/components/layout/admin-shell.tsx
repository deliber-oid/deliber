"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  ClipboardCheck,
  FileBarChart,
  Files,
  FolderOpen,
  Landmark,
  LayoutDashboard,
  LayoutGrid,
  MessagesSquare,
  Scale,
  ScrollText,
  Shield,
  Users,
} from "lucide-react";
import { AppChrome } from "@/components/layout/app-chrome";
import { ExpedienteRail, type RailSection } from "@/components/layout/expediente-rail";
import { SidebarAccount } from "@/components/layout/sidebar-account";
import { GlobalNav, MobileLink } from "@/components/layout/shell-nav";
import {
  EXPEDIENTE_SECTIONS,
  GLOBAL_NAV,
  adminPageTitle,
  expedienteHref,
  isExpedienteSectionActive,
  isGlobalNavActive,
  type ExpedienteNav,
} from "@/lib/admin-nav";
import type { SidebarExpediente } from "@/lib/sidebar-expediente";

const globalIcons = {
  inicio: LayoutDashboard,
  consultas: FolderOpen,
  estadisticas: BarChart3,
  entidad: Landmark,
} as const;

const sectionIcons = {
  General: LayoutGrid,
  Memoria: ScrollText,
  Documentación: Files,
  Afirmaciones: MessagesSquare,
  Moderación: Shield,
  Grupos: Users,
  Consensos: Scale,
  Informe: FileBarChart,
  Auditoría: ClipboardCheck,
} as const;

export function AdminShell({
  expediente,
  expedientes,
  children,
}: {
  expediente: ExpedienteNav | null;
  expedientes: SidebarExpediente[];
  children: ReactNode;
}) {
  const pathname = usePathname();
  const routeId = /^\/admin\/topics\/([^/]+)/.exec(pathname)?.[1] ?? null;
  const globalItems = GLOBAL_NAV.map((item) => ({
    href: item.href,
    label: item.label,
    icon: globalIcons[item.icon],
    active: isGlobalNavActive(pathname, item.href),
  }));

  function headingFor(id: string) {
    const fromList = expedientes.find((item) => item.id === id);
    if (fromList) return fromList.fileNumber || fromList.title || "Expediente";
    if (expediente?.id === id) return expediente.fileNumber || expediente.title || "Expediente";
    return "Expediente";
  }

  function sectionsFor(id: string): RailSection[] {
    return EXPEDIENTE_SECTIONS.map((section) => ({
      label: section.label,
      href: expedienteHref(id, section.suffix),
      active: isExpedienteSectionActive(pathname, id, section.suffix),
      icon: sectionIcons[section.label],
    }));
  }

  const topic = routeId ? expedientes.find((item) => item.id === routeId) : undefined;
  const topicTitle = topic?.title || (expediente?.id === routeId ? expediente.title : "") || "Expediente";
  const section = routeId
    ? EXPEDIENTE_SECTIONS.find((item) => item.suffix && isExpedienteSectionActive(pathname, routeId, item.suffix))
    : undefined;

  return (
    <AppChrome
      home="/admin"
      title={routeId ? topicTitle : adminPageTitle(pathname)}
      detail={section?.label}
      badge="Acceso institucional"
      settingsHref="/admin/ajustes"
      globalNav={<GlobalNav items={globalItems} />}
      expediente={
        <ExpedienteRail
          items={expedientes}
          activeId={routeId}
          hrefFor={(item) => `/admin/topics/${item.id}`}
          headingFor={headingFor}
          sectionsFor={sectionsFor}
          allHref="/admin/consultas"
          emptyLabel="Todavía no hay expedientes."
        />
      }
      mobileNav={
        <>
          {globalItems.map((item) => (
            <MobileLink key={item.href} href={item.href} label={item.label} active={item.active} />
          ))}
          {routeId ? (
            <>
              <MobileLink href="/admin/consultas" label="Expedientes" active={false} />
              {sectionsFor(routeId).map((section) => (
                <MobileLink key={section.href} href={section.href} label={section.label} active={section.active} />
              ))}
            </>
          ) : null}
          <MobileLink href="/admin/perfil" label="Perfil" active={pathname.startsWith("/admin/perfil")} />
        </>
      }
      account={
        <SidebarAccount
          initials="IN"
          title="Órgano instructor"
          subtitle="Panel institucional"
          profileHref="/admin/perfil"
          settingsHref="/admin/ajustes"
        />
      }
    >
      {children}
    </AppChrome>
  );
}
