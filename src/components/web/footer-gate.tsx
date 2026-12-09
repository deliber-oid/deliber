"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { ROUTES } from "@/i18n/locales";

/* La portada muestra solo el hero: sin pie de página (en los dos idiomas). */
export function WebFooterGate({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? "/";
  return pathname === ROUTES.home.es || pathname === ROUTES.home.en ? null : children;
}
