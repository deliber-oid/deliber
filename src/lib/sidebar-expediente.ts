import type { TopicStatus } from "@/types/domain";

export const SIDEBAR_EXPEDIENTE_LIMIT = 8;

export type SidebarExpediente = {
  id: string;
  fileNumber: string;
  title: string;
  status?: TopicStatus;
  closed?: boolean;
};
