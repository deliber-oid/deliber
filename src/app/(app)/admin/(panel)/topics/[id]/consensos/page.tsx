import { AdminTopicScreen } from "@/components/admin/topic-screen";

export const dynamic = "force-dynamic";

export default async function InsightsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <AdminTopicScreen id={id} section="consensos" />;
}
