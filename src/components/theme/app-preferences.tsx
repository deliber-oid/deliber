"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

type Theme = "light" | "dark";

type Preferences = {
  theme: Theme;
  collapsed: boolean;
  toggleTheme: () => void;
  toggleCollapsed: () => void;
  expandSidebar: () => void;
};

const PreferencesContext = createContext<Preferences | null>(null);

function persist(name: string, value: string) {
  document.cookie = `${name}=${value};path=/;max-age=31536000;SameSite=Lax`;
}

export function useAppPreferences(): Preferences {
  const value = useContext(PreferencesContext);
  if (!value) {
    throw new Error("Las preferencias de la aplicación solo están disponibles dentro del panel.");
  }
  return value;
}

export function AppPreferences({
  initialTheme,
  initialCollapsed,
  children,
}: {
  initialTheme: Theme;
  initialCollapsed: boolean;
  children: ReactNode;
}) {
  const [theme, setTheme] = useState<Theme>(initialTheme);
  const [collapsed, setCollapsed] = useState(initialCollapsed);

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    persist("agora-theme", next);
  }

  function toggleCollapsed() {
    const next = !collapsed;
    setCollapsed(next);
    persist("agora-sidebar", next ? "collapsed" : "expanded");
  }

  function expandSidebar() {
    if (!collapsed) return;
    setCollapsed(false);
    persist("agora-sidebar", "expanded");
  }

  return (
    <PreferencesContext.Provider value={{ theme, collapsed, toggleTheme, toggleCollapsed, expandSidebar }}>
      <div className={cn("min-h-dvh bg-background text-foreground", theme === "dark" && "dark")}>{children}</div>
    </PreferencesContext.Provider>
  );
}
