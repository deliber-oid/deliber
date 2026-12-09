"use client";

import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAppPreferences } from "@/components/theme/app-preferences";
import { sidebarFade } from "@/components/layout/sidebar-fade";

export function ThemeToggle({
  showLabel = false,
  rail = false,
  className,
}: {
  showLabel?: boolean;
  rail?: boolean;
  className?: string;
}) {
  const { theme, toggleTheme } = useAppPreferences();
  const dark = theme === "dark";
  const label = dark ? "Tema claro" : "Tema oscuro";
  const icon = dark ? <Sun className="size-4 shrink-0" /> : <Moon className="size-4 shrink-0" />;

  if (rail) {
    return (
      <button
        type="button"
        onClick={toggleTheme}
        aria-pressed={dark}
        aria-label={label}
        title={label}
        className={cn(
          "flex h-9 w-full items-center overflow-hidden rounded-full text-left text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
          className,
        )}
      >
        <span className="grid size-9 shrink-0 place-items-center">{icon}</span>
        <span className={cn("min-w-0 flex-1 truncate pr-3 text-left whitespace-nowrap", sidebarFade(!showLabel))}>
          {label}
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-pressed={dark}
      aria-label={label}
      title={label}
      className={cn(
        "flex items-center justify-center gap-2 rounded-full text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
        showLabel ? "h-9 px-3" : "size-9",
        className,
      )}
    >
      {icon}
      {showLabel ? <span className="truncate">{label}</span> : null}
    </button>
  );
}
