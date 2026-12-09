"use client";

import Link from "next/link";
import { Settings } from "lucide-react";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { useAppPreferences } from "@/components/theme/app-preferences";
import { cn } from "@/lib/utils";
import { sidebarFade } from "@/components/layout/sidebar-fade";

export function SidebarAccount({
  initials,
  title,
  subtitle,
  profileHref,
  settingsHref,
}: {
  initials: string;
  title: string;
  subtitle: string;
  profileHref: string;
  settingsHref: string;
}) {
  const { collapsed } = useAppPreferences();

  return (
    <div className="flex flex-col gap-1">
      <Link
        href={profileHref}
        aria-label="Perfil"
        title="Perfil"
        className={cn(
          "flex items-center overflow-hidden rounded-full py-1 transition-colors hover:bg-muted",
        )}
      >
        <span className="grid size-9 shrink-0 place-items-center">
          <span className="grid size-8 place-items-center rounded-2xl bg-highlight/15 text-xs font-medium text-highlight-ink">
            {initials}
          </span>
        </span>
        <span className={cn("min-w-0 pr-3", sidebarFade(collapsed))}>
          <span className="block truncate text-sm font-medium text-foreground">{title}</span>
          <span className="block truncate text-xs text-muted-foreground">{subtitle}</span>
        </span>
      </Link>
      <ThemeToggle rail showLabel={!collapsed} />
      <Link
        href={settingsHref}
        aria-label="Ajustes"
        title="Ajustes"
        className={cn(
          "flex h-9 items-center overflow-hidden rounded-full text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
        )}
      >
        <span className="grid size-9 shrink-0 place-items-center">
          <Settings className="size-4" />
        </span>
        <span className={cn("min-w-0 flex-1 truncate pr-3 whitespace-nowrap", sidebarFade(collapsed))}>
          Ajustes
        </span>
      </Link>
    </div>
  );
}
