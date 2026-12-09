import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { ConsultationEntry } from "@/components/deliberation/consultation-entry";
import { citizenVista } from "@/lib/citizen-nav";
import { buildPriorBriefing } from "@/lib/prior-briefing";
import { topicIdSchema } from "@/schemas/topic";
import { hasAcceptedBriefing } from "@/server/services/briefing";
import { listTopicDocuments } from "@/server/services/documents";
import { getVisibleTopic } from "@/server/services/topics";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ vista?: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  if (!topicIdSchema.safeParse(id).success) return { title: "Consulta" };
  const topic = await getVisibleTopic(id);
  if (!topic) return { title: "Consulta" };
  return { title: topic.title, description: topic.description };
}

export default async function ConsultationPage({ params, searchParams }: PageProps) {
  const { id } = await params;
  const query = await searchParams;
  if (!topicIdSchema.safeParse(id).success) notFound();
  const topic = await getVisibleTopic(id);
  if (!topic) notFound();

  const closed = topic.status === "closed";
  const alreadyRead = closed ? false : await hasAcceptedBriefing(topic.id);
  if (!query.vista && !closed && alreadyRead) redirect(`/consultas/${id}?vista=deliberar`);

  const documents = await listTopicDocuments(topic.id);

  return (
    <ConsultationEntry
      briefing={buildPriorBriefing(topic, documents)}
      closed={closed}
      alreadyRead={alreadyRead}
      vista={citizenVista(query.vista)}
    />
  );
}
