import { LoginForm } from "@/components/admin/login-form";

function safeNext(value: string | undefined): string {
  if (!value || !value.startsWith("/admin") || value.startsWith("//") || value.startsWith("/admin/login")) {
    return "/admin";
  }
  return value;
}

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const params = await searchParams;
  return (
    <div className="min-h-dvh bg-background">
      <LoginForm nextPath={safeNext(params.next)} />
    </div>
  );
}
