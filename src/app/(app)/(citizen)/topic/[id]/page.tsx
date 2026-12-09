import { notFound, redirect } from "next/navigation";
import { topicIdSchema } from "@/schemas/topic";

export const dynamic = "force-dynamic";

export default async function TopicRedirect({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!topicIdSchema.safeParse(id).success) notFound();
  redirect(`/consultas/${id}`);
}
