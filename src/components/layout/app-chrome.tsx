"use client";

import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";
import { PanelLeftClose, PanelLeftOpen, Settings } from "lucide-react";
import { PRODUCT_NAME } from "@/config/product";
import { PageBarLeadingSlot, PageBarSlotProvider, PageBarTrailingSlot } from "@/components/layout/page-bar";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { useAppPreferences } from "@/components/theme/app-preferences";
import { cn } from "@/lib/utils";
import { sidebarFade } from "@/components/layout/sidebar-fade";

export function AppChrome({
  home,
  title,
  detail,
  badge,
  globalNav,
  expediente,
  account,
  mobileNav,
  settingsHref,
  children,
}: {
  home: string;
  title: string;
  detail?: string;
  badge: string;
  globalNav: ReactNode;
  expediente: ReactNode;
  account: ReactNode;
  mobileNav: ReactNode;
  settingsHref: string;
  children: ReactNode;
}) {
  const { collapsed, toggleCollapsed } = useAppPreferences();

  return (
    <PageBarSlotProvider>
    <div className="flex h-dvh gap-3 overflow-hidden bg-shell p-3 text-foreground">
      <aside
        style={{ "--sidebar-collapsed": "3.25rem", "--sidebar-expanded": "18.75rem" } as CSSProperties}
        className={cn(
          "hidden h-full min-h-0 shrink-0 flex-col gap-3 transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none motion-reduce:delay-0 md:flex",
          collapsed ? "w-[var(--sidebar-collapsed)] delay-150" : "w-[var(--sidebar-expanded)] delay-0",
        )}
      >
        <div className="tile flex shrink-0 flex-col overflow-hidden px-2 py-2.5">
          <div className="mb-4 flex items-center gap-2 overflow-hidden">
            {collapsed ? (
              <button
                type="button"
                onClick={toggleCollapsed}
                aria-label="Desplegar la barra lateral"
                title="Desplegar"
                className="group/logo grid size-9 shrink-0 place-items-center rounded-full bg-highlight/12 text-highlight-ink"
              >
                <span className="font-display text-sm group-hover/logo:hidden group-focus-visible/logo:hidden">Á</span>
                <PanelLeftOpen className="hidden size-4 group-hover/logo:block group-focus-visible/logo:block" />
              </button>
            ) : (
              <Link
                href={home}
                title={PRODUCT_NAME}
                aria-label={PRODUCT_NAME}
                className="grid size-9 shrink-0 place-items-center rounded-full bg-highlight/12 font-display text-sm text-highlight-ink"
              >
                Á
              </Link>
            )}
            <Link
              href={home}
              tabIndex={collapsed ? -1 : undefined}
              aria-hidden={collapsed}
              className={cn(
                "min-w-0 flex-1 truncate font-display text-xl whitespace-nowrap text-foreground",
                sidebarFade(collapsed),
              )}
            >
              {PRODUCT_NAME}
            </Link>
            <button
              type="button"
              onClick={toggleCollapsed}
              tabIndex={collapsed ? -1 : undefined}
              aria-hidden={collapsed}
              aria-label="Minimizar la barra lateral"
              title="Minimizar"
              className={cn(
                "grid size-8 shrink-0 place-items-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground",
                sidebarFade(collapsed),
              )}
            >
              <PanelLeftClose className="size-4" />
            </button>
          </div>
          {globalNav}
        </div>

        <div className="tile flex min-h-0 flex-1 flex-col overflow-hidden px-2 py-2">{expediente}</div>

        <div className="tile shrink-0 overflow-hidden px-2 py-2">{account}</div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col gap-3 overflow-hidden">
        <header className="tile flex min-h-12 items-center gap-3 px-4 py-1.5">
          <Link href={home} className="flex shrink-0 items-center md:hidden" aria-label={PRODUCT_NAME}>
            <span className="grid size-8 place-items-center rounded-full bg-highlight/12 font-display text-sm text-highlight-ink">
              Á
            </span>
          </Link>
          <PageBarLeadingSlot className="flex shrink-0 items-center gap-2" />
          <h1 className="min-w-0 flex-1 truncate text-lg font-medium tracking-[-0.03em] text-foreground md:text-xl">
            {title}
          </h1>
          {detail ? <p className="hidden shrink-0 text-sm text-muted-foreground sm:block">{detail}</p> : null}
          <PageBarTrailingSlot className="flex shrink-0 items-center gap-2" />
          <div className="flex shrink-0 items-center gap-1">
            <div className="flex items-center gap-1 md:hidden">
              <ThemeToggle />
              <Link
                href={settingsHref}
                aria-label="Ajustes"
                className="grid size-9 place-items-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <Settings className="size-4" />
              </Link>
            </div>
            <span className="rounded-full bg-highlight px-3 py-1 text-xs font-medium text-[#171717]">{badge}</span>
          </div>
        </header>
        <div className="flex gap-2 overflow-x-auto md:hidden">{mobileNav}</div>
        <main className="min-h-0 flex-1 overflow-y-auto text-foreground">{children}</main>
      </div>
    </div>
    </PageBarSlotProvider>
  );
}
