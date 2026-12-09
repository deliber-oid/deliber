"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export function ScopeNoteForm({ topicId, initial, locked }: { topicId: string; initial: string; locked: boolean }) {
  const router = useRouter();
  const [text, setText] = useState(initial);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function save() {
    setPending(true);
    setMessage(null);
    try {
      const response = await fetch(`/api/admin/topics/${topicId}/scope`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const body = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) {
        setMessage(body?.error ?? "No se ha guardado la nota de alcance.");
        return;
      }
      setMessage("Nota de alcance guardada.");
      router.refresh();
    } catch {
      setMessage("No se ha guardado la nota de alcance.");
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="tile space-y-3 px-5 py-5">
      <h2 className="text-lg font-semibold tracking-tight">Alcance de la convocatoria</h2>
      <p className="text-sm leading-relaxed text-muted-foreground">
        Cómo se difundió el enlace, cuántos días estuvo abierto y qué canales no se usaron. Entra en el informe
        para que el porcentaje no se lea como la voz de todo el municipio.
      </p>
      <Textarea value={text} maxLength={2000} disabled={locked} onChange={(event) => setText(event.target.value)} />
      <Button type="button" disabled={pending || locked} onClick={() => void save()}>
        {pending ? "Guardando…" : "Guardar nota de alcance"}
      </Button>
      {message ? <p className="text-sm">{message}</p> : null}
    </section>
  );
}
