"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { LEGAL_MEMORY_SECTIONS } from "@/lib/legal-memory";
import { legalMemorySchema } from "@/schemas/admin";
import type { LegalMemory, TopicStatus } from "@/types/domain";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export function MemoryForm({
  topicId,
  topicStatus,
  memory,
  rectification,
}: {
  topicId: string;
  topicStatus: TopicStatus;
  memory: LegalMemory;
  rectification: string;
}) {
  const router = useRouter();
  const [values, setValues] = useState<LegalMemory>(memory);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [pending, setPending] = useState(false);
  const [note, setNote] = useState(rectification);
  const [noteMessage, setNoteMessage] = useState<string | null>(null);
  const frozen = topicStatus !== "draft";

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = legalMemorySchema.safeParse(values);
    if (!parsed.success) {
      setSaved(false);
      setError(parsed.error.issues[0]?.message ?? "Completa los cuatro apartados.");
      return;
    }
    setPending(true);
    setError(null);
    setSaved(false);
    try {
      const response = await fetch(`/api/admin/topics/${topicId}/memory`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const body = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) {
        setError(body?.error ?? "No se ha podido guardar la memoria.");
        return;
      }
      setSaved(true);
      router.refresh();
    } catch {
      setError("No se ha podido guardar la memoria.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3" noValidate>
      <div className="px-5">
        <h2 className="text-sm font-semibold">Memoria del artículo 133.1</h2>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
          Redacta los cuatro apartados antes de abrir la consulta. Al activar el trámite, esta ficha queda congelada.
          Un error material se corrige con una rectificación, que la ciudadanía ve junto a la memoria.
        </p>
      </div>
      <div className="grid items-start gap-3 lg:grid-cols-2">
      {LEGAL_MEMORY_SECTIONS.map((section) => {
        const value = values[section.key];
        const fieldId = `memory-${section.key}`;
        return (
          <section key={section.key} className="tile px-5 py-4" aria-labelledby={fieldId + "-title"}>
            <h2 id={fieldId + "-title"} className="text-sm font-semibold">
              Apartado {section.code}. {section.title}
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">Artículo 133.1.{section.code.toLowerCase()} de la Ley 39/2015</p>
            <div className="mt-3">
              {frozen ? (
                <p className="text-sm leading-relaxed">{value || "Este apartado no consta."}</p>
              ) : (
                <Textarea
                  id={fieldId}
                  value={value}
                  maxLength={4000}
                  aria-required="true"
                  onChange={(event) => {
                    const next = event.target.value.slice(0, 4000);
                    setValues((current) => ({ ...current, [section.key]: next }));
                    setError(null);
                    setSaved(false);
                  }}
                />
              )}
            </div>
          </section>
        );
      })}
      </div>
      {topicStatus === "active" ? (
        <section className="tile px-5 py-4">
          <h2 className="text-sm font-semibold">Rectificación</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Se muestra a la ciudadanía sin reescribir los cuatro apartados.
          </p>
          <div className="mt-3">
            <Textarea value={note} maxLength={2000} onChange={(event) => setNote(event.target.value.slice(0, 2000))} />
          </div>
          <Button
            type="button"
            className="mt-3"
            disabled={pending}
            onClick={() => {
              void (async () => {
                setPending(true);
                setNoteMessage(null);
                setError(null);
                try {
                  const response = await fetch(`/api/admin/topics/${topicId}/rectification`, {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ text: note }),
                  });
                  const body = (await response.json().catch(() => null)) as { error?: string } | null;
                  if (!response.ok) {
                    setError(body?.error ?? "No se ha guardado la rectificación.");
                    return;
                  }
                  setNoteMessage("Rectificación publicada en la ficha previa.");
                  router.refresh();
                } catch {
                  setError("No se ha guardado la rectificación.");
                } finally {
                  setPending(false);
                }
              })();
            }}
          >
            Publicar rectificación
          </Button>
          {noteMessage ? <p className="mt-3 text-sm text-[#146C36]">{noteMessage}</p> : null}
        </section>
      ) : null}
      {topicStatus === "closed" ? (
        <p className="px-5 text-sm text-muted-foreground">
          El trámite está cerrado. La memoria y su rectificación quedan como constan.
          {rectification ? ` Rectificación: ${rectification}` : ""}
        </p>
      ) : null}
      {topicStatus === "draft" ? (
        <div className="flex flex-wrap items-center gap-3 px-5">
          <Button type="submit" disabled={pending}>
            {pending ? "Guardando…" : "Guardar memoria"}
          </Button>
          {saved ? (
            <p className="text-sm text-[#146C36]" role="status">
              Memoria guardada. La ciudadanía la verá al entrar en la consulta.
            </p>
          ) : null}
        </div>
      ) : null}
      {error ? (
        <p className="px-5 text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}
    </form>
  );
}
