"use client";

import type { ComponentType } from "react";
import Link from "next/link";
import { useAppPreferences } from "@/components/theme/app-preferences";
import { cn } from "@/lib/utils";
import { sidebarFade } from "@/components/layout/sidebar-fade";

export function NavLink({
  href,
  label,
  icon: Icon,
  active,
}: {
  href: string;
  label: string;
  icon: ComponentType<{ className?: string }>;
  active: boolean;
}) {
  const { collapsed } = useAppPreferences();

  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      title={collapsed ? label : undefined}
      className={cn(
        "flex h-9 w-full items-center overflow-hidden rounded-full text-sm transition-colors",
        active
          ? "bg-highlight font-medium text-[#161616]"
          : "text-muted-foreground hover:bg-muted hover:text-foreground",
      )}
    >
      <span className="grid size-9 shrink-0 place-items-center">
        <Icon className={cn("size-4", active ? "text-[#161616]" : "text-muted-foreground")} />
      </span>
      <span className={cn("min-w-0 flex-1 truncate pr-3 whitespace-nowrap", sidebarFade(collapsed))}>
        {label}
      </span>
    </Link>
  );
}

export function GlobalNav({
  items,
}: {
  items: {
    href: string;
    label: string;
    icon: ComponentType<{ className?: string }>;
    active: boolean;
  }[];
}) {
  return (
    <nav aria-label="Páginas generales" className="flex flex-col gap-1">
      {items.map((item) => (
        <NavLink key={item.href} href={item.href} label={item.label} icon={item.icon} active={item.active} />
      ))}
    </nav>
  );
}

export function MobileLink({ href, label, active }: { href: string; label: string; active: boolean }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "shrink-0 rounded-full px-3 py-1.5 text-xs",
        active ? "bg-highlight font-medium text-[#161616]" : "bg-card text-muted-foreground",
      )}
    >
      {label}
    </Link>
  );
}
