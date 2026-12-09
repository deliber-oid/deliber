"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";

export function LoginForm({ nextPath }: { nextPath: string }) {
  const [key, setKey] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key }),
      });
      const body = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) {
        setError(body?.error ?? "No se ha podido abrir el panel.");
        return;
      }
      window.location.assign(nextPath);
    } catch {
      setError("No se ha podido abrir el panel.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="tile mx-auto mt-16 w-full max-w-sm px-6 py-7">
      <p className="text-sm font-medium text-highlight-ink">Deliber</p>
      <h1 className="mt-2 text-[2rem] font-medium leading-[0.98] tracking-[-0.045em]">Acceso institucional</h1>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        Clave interna del órgano que instruye el expediente. No es una cuenta de participación ciudadana.
      </p>
      <label className="mt-5 block text-sm font-semibold" htmlFor="admin-key">
        Clave
      </label>
      <input
        id="admin-key"
        type="password"
        autoComplete="current-password"
        value={key}
        onChange={(event) => setKey(event.target.value)}
        className="mt-2 h-11 w-full rounded-full border bg-[#ececec] px-4 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
        required
      />
      {error ? <p className="mt-3 text-sm text-destructive">{error}</p> : null}
      <Button type="submit" className="mt-5 w-full" disabled={pending}>
        {pending ? "Comprobando…" : "Entrar"}
      </Button>
    </form>
  );
}
