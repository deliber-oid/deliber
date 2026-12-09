import { redirect } from "next/navigation";

export default async function LegacyAxisPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  redirect(`/admin/topics/${id}/semilla`);
}
