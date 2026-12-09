"use client";

import { useEffect, useRef, useState, type ComponentType } from "react";
import Link from "next/link";
import { ArrowLeft, Search } from "lucide-react";
import { useAppPreferences } from "@/components/theme/app-preferences";
import { SIDEBAR_EXPEDIENTE_LIMIT, type SidebarExpediente } from "@/lib/sidebar-expediente";
import { cn } from "@/lib/utils";
import { sidebarFade, sidebarReveal } from "@/components/layout/sidebar-fade";

export type RailSection = {
  label: string;
  href: string;
  active: boolean;
  icon: ComponentType<{ className?: string }>;
};

function fold(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

function rank(item: SidebarExpediente): number {
  if (item.status === "active" || item.closed === false) return 0;
  if (item.status === "draft") return 1;
  if (item.status === "closed" || item.closed === true) return 2;
  return 3;
}

function mark(item: SidebarExpediente): string {
  const digits = item.fileNumber.replace(/\D/g, "");
  if (digits.length >= 2) return digits.slice(-2);
  const letters = item.title
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? "")
    .join("");
  return letters || "EX";
}

export function ExpedienteRailFallback() {
  return (
    <div className="flex flex-col gap-2 px-3 py-2" aria-hidden="true">
      <div className="h-9 rounded-full bg-muted" />
      <div className="h-10 rounded-full bg-muted" />
      <div className="h-10 rounded-full bg-muted" />
    </div>
  );
}

export function ExpedienteRail({
  items,
  activeId,
  hrefFor,
  headingFor,
  sectionsFor,
  allHref,
  emptyLabel,
}: {
  items: SidebarExpediente[];
  activeId: string | null;
  hrefFor: (item: SidebarExpediente) => string;
  headingFor: (id: string) => string;
  sectionsFor: (id: string) => RailSection[];
  allHref: string;
  emptyLabel: string;
}) {
  const { collapsed, expandSidebar } = useAppPreferences();
  const [query, setQuery] = useState("");
  const [preferList, setPreferList] = useState(false);
  const [pickedId, setPickedId] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const focusAfterExpand = useRef(false);

  useEffect(() => {
    setPickedId(null);
    setPreferList(false);
  }, [activeId]);

  useEffect(() => {
    if (!collapsed && focusAfterExpand.current) {
      focusAfterExpand.current = false;
      inputRef.current?.focus();
    }
  }, [collapsed]);

  const ordered = [...items].sort(
    (left, right) => rank(left) - rank(right) || left.title.localeCompare(right.title, "es"),
  );
  const needle = fold(query.trim());
  const filtered = needle
    ? ordered.filter((item) => fold(`${item.fileNumber} ${item.title}`).includes(needle))
    : ordered;
  const shown = filtered.slice(0, SIDEBAR_EXPEDIENTE_LIMIT);
  const shownId = preferList ? null : (pickedId ?? activeId);
  const sections = shownId ? sectionsFor(shownId) : [];
  const showSections = Boolean(shownId);
  const caption = needle
    ? `${filtered.length} ${filtered.length === 1 ? "coincidencia" : "coincidencias"}`
    : items.length > SIDEBAR_EXPEDIENTE_LIMIT
      ? `${Math.min(SIDEBAR_EXPEDIENTE_LIMIT, filtered.length)} de ${items.length}`
      : `${items.length} ${items.length === 1 ? "expediente" : "expedientes"}`;

  function openSearch() {
    focusAfterExpand.current = true;
    expandSidebar();
  }

  return (
    <div className="relative min-h-0 flex-1 overflow-hidden">
      <div
        className={cn(
          "absolute inset-y-0 left-0 flex h-full w-[200%] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
          showSections ? "-translate-x-1/2" : "translate-x-0",
        )}
      >
        <div className="flex h-full w-1/2 shrink-0 flex-col" inert={showSections} aria-hidden={showSections}>
          <div className="pb-1">
            <div className="relative h-9 overflow-hidden">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Buscar expediente"
                tabIndex={collapsed ? -1 : 0}
                aria-hidden={collapsed}
                className={cn(
                  "h-9 w-full rounded-full bg-muted pr-3 pl-9 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring",
                  sidebarFade(collapsed),
                )}
              />
              {collapsed ? (
                <button
                  type="button"
                  onClick={openSearch}
                  aria-label="Buscar expediente"
                  title="Buscar expediente"
                  className="absolute inset-y-0 left-0 w-9"
                />
              ) : null}
            </div>
            <p
              className={cn(
                "overflow-hidden pl-9 pr-2 text-[11px] font-medium tracking-wide text-muted-foreground",
                sidebarReveal(collapsed, "max-h-8 pt-1.5"),
              )}
            >
              {caption}
            </p>
          </div>
          <nav aria-label="Expedientes" className="min-h-0 flex-1 overflow-y-auto pb-1">
            {shown.length === 0 ? (
              <p className={cn("px-3 py-3 text-sm text-muted-foreground", sidebarFade(collapsed))}>
                {needle ? "Ningún expediente coincide." : emptyLabel}
              </p>
            ) : (
              <ul className="flex flex-col gap-1">
                {shown.map((item) => {
                  const title = item.fileNumber || item.title || "Expediente";
                  const active = item.id === activeId;
                  return (
                    <li key={item.id}>
                      <Link
                        href={hrefFor(item)}
                        title={collapsed ? title : item.title}
                        aria-current={active ? "page" : undefined}
                        onClick={() => {
                          setPreferList(false);
                          setPickedId(item.id);
                        }}
                        className={cn(
                          "flex w-full items-center overflow-hidden rounded-full py-1.5 text-sm transition-colors",
                          active ? "bg-highlight font-medium text-[#161616]" : "text-foreground hover:bg-muted",
                        )}
                      >
                        <span className="grid size-9 shrink-0 place-items-center">
                          <span
                            className={cn(
                              "grid size-7 place-items-center rounded-full text-[11px] font-medium",
                              active ? "bg-white text-[#161616]" : "bg-muted text-muted-foreground",
                            )}
                          >
                            {mark(item)}
                          </span>
                        </span>
                        <span className={cn("min-w-0 flex-1 pr-3", sidebarFade(collapsed))}>
                          <span className="block truncate">{title}</span>
                          {item.fileNumber && item.title ? (
                            <span className={cn("block truncate text-xs", active ? "text-[#161616]/70" : "text-muted-foreground")}>
                              {item.title}
                            </span>
                          ) : null}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </nav>
          <div
              className={cn(
                "overflow-hidden",
                sidebarReveal(collapsed || items.length <= SIDEBAR_EXPEDIENTE_LIMIT, "max-h-8"),
              )}
          >
            <Link
              href={allHref}
              tabIndex={collapsed || items.length <= SIDEBAR_EXPEDIENTE_LIMIT ? -1 : undefined}
              aria-hidden={collapsed || items.length <= SIDEBAR_EXPEDIENTE_LIMIT}
              className="mt-1 mb-1 inline-block pl-9 text-xs font-medium text-highlight-ink hover:underline"
            >
              Ver todas
            </Link>
          </div>
        </div>

        <div className="flex h-full w-1/2 shrink-0 flex-col" inert={!showSections} aria-hidden={!showSections}>
          <div className="pb-1">
            <button
              type="button"
              onClick={() => {
                setPreferList(true);
                setPickedId(null);
              }}
              aria-label="Volver a la lista de expedientes"
              title="Expedientes"
              className={cn(
                "flex h-9 w-full items-center overflow-hidden rounded-full text-left text-sm font-medium text-foreground hover:bg-muted",
              )}
            >
              <span className="grid size-9 shrink-0 place-items-center">
                <ArrowLeft className="size-4" />
              </span>
              <span className={cn("min-w-0 flex-1 truncate pr-3 whitespace-nowrap", sidebarFade(collapsed))}>
                Expedientes
              </span>
            </button>
            <p
              className={cn(
                "overflow-hidden pl-9 pr-2 text-xs text-muted-foreground",
                sidebarReveal(collapsed || !shownId, "max-h-6 pt-1.5"),
              )}
              title={shownId ? headingFor(shownId) : undefined}
            >
              {shownId ? headingFor(shownId) : ""}
            </p>
          </div>
          <nav aria-label="Páginas del expediente" className="min-h-0 flex-1 overflow-y-auto pb-2">
            <ul className="flex flex-col gap-1">
              {sections.map((section) => {
                const Icon = section.icon;
                return (
                  <li key={section.href}>
                    <Link
                      href={section.href}
                      aria-current={section.active ? "page" : undefined}
                      title={collapsed ? section.label : undefined}
                      className={cn(
                        "flex h-9 w-full items-center overflow-hidden rounded-full text-sm transition-colors",
                        section.active
                          ? "bg-highlight font-medium text-[#161616]"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground",
                      )}
                    >
                      <span className="grid size-9 shrink-0 place-items-center">
                        <Icon className={cn("size-4", section.active ? "text-[#161616]" : "text-muted-foreground")} />
                      </span>
                      <span className={cn("min-w-0 flex-1 truncate pr-3 whitespace-nowrap", sidebarFade(collapsed))}>
                        {section.label}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
      </div>
    </div>
  );
}
