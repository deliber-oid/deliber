"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { BriefingFields } from "@/components/admin/briefing-fields";
import { DocumentReader } from "@/components/documents/document-reader";
import { Button } from "@/components/ui/button";
import { civicBriefingSchema } from "@/schemas/admin";
import type { CivicBriefing, CivicBriefingKey } from "@/lib/civic-briefing";
import type { PublicDocument } from "@/lib/prior-briefing";
import type { TopicDocument, TopicStatus } from "@/types/domain";

function toPublic(documents: TopicDocument[]): PublicDocument[] {
  return documents.map((document) => ({
    id: document.id,
    title: document.title,
    fileName: document.fileName,
    mimeType: document.mimeType,
    sizeBytes: document.sizeBytes,
  }));
}

export function DocumentationDesk({
  topicId,
  topicStatus,
  briefing,
  documents,
}: {
  topicId: string;
  topicStatus: TopicStatus;
  briefing: CivicBriefing;
  documents: TopicDocument[];
}) {
  const router = useRouter();
  const locked = topicStatus === "closed";
  const [values, setValues] = useState<CivicBriefing>(briefing);
  const [title, setTitle] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [pending, setPending] = useState(false);

  function update(key: CivicBriefingKey, value: string) {
    setValues((current) => ({ ...current, [key]: value }));
    setSaved(false);
  }

  async function saveBriefing(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = civicBriefingSchema.safeParse(values);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Revisa la ficha ciudadana.");
      return;
    }
    setPending(true);
    setError(null);
    setSaved(false);
    try {
      const response = await fetch(`/api/admin/topics/${topicId}/briefing`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const body = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) {
        setError(body?.error ?? "No se ha podido guardar la ficha.");
        return;
      }
      setSaved(true);
      router.refresh();
    } catch {
      setError("No se ha podido guardar la ficha.");
    } finally {
      setPending(false);
    }
  }

  async function upload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file) {
      setError("Adjunta un archivo.");
      return;
    }
    const form = new FormData();
    form.set("title", title);
    form.set("file", file);
    setPending(true);
    setError(null);
    try {
      const response = await fetch(`/api/admin/topics/${topicId}/documents`, { method: "POST", body: form });
      const body = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) {
        setError(body?.error ?? "No se ha podido subir el documento.");
        return;
      }
      setTitle("");
      setFile(null);
      router.refresh();
    } catch {
      setError("No se ha podido subir el documento.");
    } finally {
      setPending(false);
    }
  }

  async function remove(documentId: string) {
    setPending(true);
    setError(null);
    try {
      const response = await fetch(`/api/admin/topics/${topicId}/documents/${documentId}`, { method: "DELETE" });
      const body = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) {
        setError(body?.error ?? "No se ha podido retirar el documento.");
        return;
      }
      router.refresh();
    } catch {
      setError("No se ha podido retirar el documento.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="space-y-3">
      <form onSubmit={saveBriefing} className="tile space-y-4 px-5 py-5">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">Ficha para la ciudadanía</h2>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">
            Resumen, medidas, puntos fuertes y débiles y el resto de apartados que se leen antes de votar. Puedes
            dejar en blanco los que todavía no consten.
          </p>
        </div>
        <BriefingFields values={values} onChange={update} disabled={locked || pending} />
        {locked ? (
          <p className="text-sm text-muted-foreground">El trámite está cerrado. La ficha ya no se modifica.</p>
        ) : (
          <Button type="submit" disabled={pending}>
            {pending ? "Guardando…" : "Guardar ficha"}
          </Button>
        )}
        {saved ? <p className="text-sm text-muted-foreground">Ficha guardada.</p> : null}
      </form>

      <section className="tile space-y-4 px-5 py-5">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">Documentos</h2>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">
            PDF, texto, PNG, JPEG o WebP, hasta 8 MB. La ciudadanía los abre y los lee dentro de la consulta, sin salir
            de la aplicación.
          </p>
        </div>
        {documents.length > 0 ? (
          <ul className="space-y-2">
            {documents.map((document) => (
              <li key={document.id} className="flex flex-wrap items-center justify-between gap-2 rounded-[1.2rem] bg-[#ececec] px-4 py-3">
                <p className="text-sm font-medium">{document.title}</p>
                {locked ? null : (
                  <Button type="button" variant="ghost" disabled={pending} onClick={() => void remove(document.id)}>
                    Retirar
                  </Button>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">Todavía no hay documentos en este expediente.</p>
        )}
        {locked ? null : (
          <form onSubmit={upload} className="space-y-3">
            <label htmlFor="document-title" className="text-sm font-semibold">
              Título que verá la ciudadanía
            </label>
            <input
              id="document-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              className="h-11 w-full rounded-full border bg-[#ececec] px-4 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              maxLength={180}
            />
            <label htmlFor="document-file" className="text-sm font-semibold">
              Archivo
            </label>
            <input
              id="document-file"
              type="file"
              accept=".pdf,.txt,.png,.jpg,.jpeg,.webp,application/pdf,text/plain,image/png,image/jpeg,image/webp"
              className="block w-full text-sm"
              onChange={(event) => setFile(event.target.files?.[0] ?? null)}
            />
            <Button type="submit" disabled={pending || title.trim().length === 0 || !file}>
              {pending ? "Subiendo…" : "Subir documento"}
            </Button>
          </form>
        )}
      </section>

      <DocumentReader documents={toPublic(documents)} />
      {error ? (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
