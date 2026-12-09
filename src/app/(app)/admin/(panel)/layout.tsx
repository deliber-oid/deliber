import type { ReactNode } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { AdminShell } from "@/components/layout/admin-shell";
import type { SidebarExpediente } from "@/lib/sidebar-expediente";
import { isAdministrator } from "@/server/auth/access";
import { PUBLIC_CONSULTATIONS_PATH } from "@/server/auth/roles";
import { listAdminTopics } from "@/server/services/admin-topics";
import { readExpedienteNav } from "@/server/services/municipality";

export default async function AdminPanelLayout({ children }: { children: ReactNode }) {
  if (!(await isAdministrator())) redirect(PUBLIC_CONSULTATIONS_PATH);
  const pathname = (await headers()).get("x-agora-path") ?? "";
  const expediente = await readExpedienteNav(pathname);
  let expedientes: SidebarExpediente[] = [];
  try {
    const topics = await listAdminTopics();
    expedientes = topics.map(({ topic }) => ({
      id: topic.id,
      fileNumber: topic.fileNumber,
      title: topic.title,
      status: topic.status,
    }));
  } catch (error) {
    console.error(error);
  }

  return (
    <AdminShell expediente={expediente} expedientes={expedientes}>
      {children}
    </AdminShell>
  );
}
