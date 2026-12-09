"use client";

import { Suspense, type ReactNode } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { BarChart3, BookOpen, FileText, FolderOpen, Handshake, House, Info, MessageSquare } from "lucide-react";
import { AppChrome } from "@/components/layout/app-chrome";
import { ExpedienteRail, ExpedienteRailFallback, type RailSection } from "@/components/layout/expediente-rail";
import { SidebarAccount } from "@/components/layout/sidebar-account";
import { GlobalNav, MobileLink } from "@/components/layout/shell-nav";
import {
  CITIZEN_NAV,
  citizenPageTitle,
  citizenSectionHref,
  isCitizenNavActive,
  type CitizenVista,
} from "@/lib/citizen-nav";
import type { SidebarExpediente } from "@/lib/sidebar-expediente";

const globalIcons = {
  inicio: House,
  consultas: FolderOpen,
  estadisticas: BarChart3,
  funcionamiento: BookOpen,
} as const;

const openSections: { key: CitizenVista; label: string; icon: typeof Info }[] = [
  { key: "informacion", label: "Información", icon: Info },
  { key: "deliberar", label: "Deliberar", icon: MessageSquare },
  { key: "acuerdos", label: "Acuerdos", icon: Handshake },
];

const closedSections: { key: CitizenVista; label: string; icon: typeof Info }[] = [
  { key: "informacion", label: "Información", icon: Info },
  { key: "acuerdos", label: "Acuerdos", icon: Handshake },
  { key: "informe", label: "Informe", icon: FileText },
];

function vistaActive(here: boolean, vista: string | null, key: CitizenVista): boolean {
  if (!here) return false;
  if (key === "informacion") return !vista || vista === "informacion";
  return vista === key;
}

export function CitizenShell({
  expedientes,
  children,
}: {
  expedientes: SidebarExpediente[];
  children: ReactNode;
}) {
  const pathname = usePathname();
  const consultationId = /^\/consultas\/([^/]+)/.exec(pathname)?.[1] ?? null;
  const consultation = consultationId ? expedientes.find((item) => item.id === consultationId) : undefined;
  const globalItems = CITIZEN_NAV.map((item) => ({
    href: item.href,
    label: item.label,
    icon: globalIcons[item.icon],
    active: isCitizenNavActive(pathname, item.href),
  }));

  return (
    <AppChrome
      home="/inicio"
      title={consultation?.title || citizenPageTitle(pathname)}
      detail={consultation?.fileNumber || undefined}
      badge="Sin registro"
      settingsHref="/ajustes"
      globalNav={<GlobalNav items={globalItems} />}
      expediente={
        <Suspense fallback={<ExpedienteRailFallback />}>
          <CitizenExpedienteRail items={expedientes} />
        </Suspense>
      }
      mobileNav={
        <Suspense fallback={null}>
          <CitizenMobileNav items={expedientes} globalItems={globalItems} />
        </Suspense>
      }
      account={
        <SidebarAccount
          initials="LP"
          title="Una persona"
          subtitle="Cl@ve o certificado"
          profileHref="/perfil"
          settingsHref="/ajustes"
        />
      }
    >
      {children}
    </AppChrome>
  );
}

function CitizenExpedienteRail({ items }: { items: SidebarExpediente[] }) {
  const pathname = usePathname();
  const vista = useSearchParams().get("vista");
  const activeId = /^\/consultas\/([^/]+)/.exec(pathname)?.[1] ?? null;

  function headingFor(id: string) {
    const item = items.find((entry) => entry.id === id);
    return item?.fileNumber || item?.title || "Expediente";
  }

  function sectionsFor(id: string): RailSection[] {
    const item = items.find((entry) => entry.id === id);
    const defs = item?.closed ? closedSections : openSections;
    const here = pathname === `/consultas/${id}`;
    return defs.map((section) => ({
      label: section.label,
      href: citizenSectionHref(id, section.key),
      active: vistaActive(here, here ? vista : null, section.key),
      icon: section.icon,
    }));
  }

  return (
    <ExpedienteRail
      items={items}
      activeId={activeId}
      hrefFor={(item) => `/consultas/${item.id}`}
      headingFor={headingFor}
      sectionsFor={sectionsFor}
      allHref="/consultas"
      emptyLabel="No hay consultas visibles."
    />
  );
}

function CitizenMobileNav({
  items,
  globalItems,
}: {
  items: SidebarExpediente[];
  globalItems: { href: string; label: string; active: boolean }[];
}) {
  const pathname = usePathname();
  const vista = useSearchParams().get("vista");
  const activeId = /^\/consultas\/([^/]+)/.exec(pathname)?.[1] ?? null;
  const current = activeId ? items.find((item) => item.id === activeId) : undefined;
  const sections = activeId
    ? (current?.closed ? closedSections : openSections).map((section) => ({
        label: section.label,
        href: citizenSectionHref(activeId, section.key),
        active: vistaActive(true, vista, section.key),
      }))
    : [];

  return (
    <>
      {globalItems.map((item) => (
        <MobileLink key={item.href} href={item.href} label={item.label} active={item.active} />
      ))}
      {activeId ? (
        <>
          <MobileLink href="/consultas" label="Expedientes" active={false} />
          {sections.map((section) => (
            <MobileLink key={section.href} href={section.href} label={section.label} active={section.active} />
          ))}
        </>
      ) : null}
      <MobileLink href="/perfil" label="Perfil" active={pathname.startsWith("/perfil")} />
    </>
  );
}
