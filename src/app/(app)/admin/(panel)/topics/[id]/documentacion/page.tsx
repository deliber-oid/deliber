import { AdminTopicScreen } from "@/components/admin/topic-screen";

export const dynamic = "force-dynamic";

export default async function DocumentacionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <AdminTopicScreen id={id} section="documentacion" />;
}
