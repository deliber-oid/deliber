import type { ReactNode } from "react";
import { CitizenShell } from "@/components/layout/citizen-shell";
import type { SidebarExpediente } from "@/lib/sidebar-expediente";
import { listPublicCatalog } from "@/server/services/topics";

export default async function CitizenLayout({ children }: { children: ReactNode }) {
  let expedientes: SidebarExpediente[] = [];
  try {
    const { open, closed } = await listPublicCatalog();
    expedientes = [
      ...open.map((topic) => ({
        id: topic.id,
        fileNumber: topic.fileNumber,
        title: topic.title,
        closed: false,
      })),
      ...closed.map((topic) => ({
        id: topic.id,
        fileNumber: topic.fileNumber,
        title: topic.title,
        closed: true,
      })),
    ];
  } catch (error) {
    console.error(error);
  }

  return <CitizenShell expedientes={expedientes}>{children}</CitizenShell>;
}
