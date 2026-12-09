import { isCitizenVisibleStatus } from "@/lib/topic-lifecycle";
import { getRepository, isSupabaseConfigured } from "@/server/repositories";
import { settleTopic } from "@/server/services/civic";
import type { Topic, TopicStatus } from "@/types/domain";

/** Lo único que el catálogo público puede mostrar. Sin memoria, votos ni identidad. */
export type PublicConsultation = {
  id: string;
  title: string;
  department: string;
  fileNumber: string;
  participationDeadline: string | null;
};

function toPublicConsultation(topic: Topic, status: TopicStatus): PublicConsultation | null {
  if (topic.status !== status) return null;
  return {
    id: topic.id,
    title: topic.title,
    department: topic.department,
    fileNumber: topic.fileNumber,
    participationDeadline: topic.endsOn,
  };
}

export async function listPublicCatalog(): Promise<{
  open: PublicConsultation[];
  closed: PublicConsultation[];
}> {
  const [active, finished] = await Promise.all([
    getRepository().listTopicsByStatus("active"),
    getRepository().listTopicsByStatus("closed"),
  ]);
  const settled = await Promise.all(active.map((topic) => settleTopic(topic)));
  const openTopics = settled.filter((topic) => topic.status === "active");
  const closedTopics = [...finished, ...settled.filter((topic) => topic.status === "closed")];
  return {
    open: openTopics.flatMap((topic) => {
      const card = toPublicConsultation(topic, "active");
      return card ? [card] : [];
    }),
    closed: closedTopics.flatMap((topic) => {
      const card = toPublicConsultation(topic, "closed");
      return card ? [card] : [];
    }),
  };
}

export async function listOpenTopics(): Promise<Topic[]> {
  return getRepository().listTopicsByStatus("active");
}

export async function listClosedTopics(): Promise<Topic[]> {
  return getRepository().listTopicsByStatus("closed");
}

export async function getVisibleTopic(id: string): Promise<Topic | null> {
  const topic = await getRepository().getTopic(id);
  if (!topic || !isCitizenVisibleStatus(topic.status)) return null;
  return settleTopic(topic);
}

export async function listApprovedForTopic(topicId: string) {
  return getRepository().listApprovedStatements(topicId);
}

export function usingLocalStore(): boolean {
  return !isSupabaseConfigured();
}

export type PublicPulse = {
  openCount: number;
  closedCount: number;
  people: number;
  votes: number;
  open: PublicConsultation[];
};

/** Recuentos públicos. Sin nombres, documentos ni propuestas pendientes de moderación. */
export async function readPublicPulse(): Promise<PublicPulse> {
  const catalog = await listPublicCatalog();
  let people = 0;
  let votes = 0;
  try {
    const census = await getRepository().getMunicipalCensus();
    people = census.blindCensus;
    votes = census.votes;
  } catch (error) {
    console.error(error);
  }
  return {
    openCount: catalog.open.length,
    closedCount: catalog.closed.length,
    people,
    votes,
    open: catalog.open,
  };
}
