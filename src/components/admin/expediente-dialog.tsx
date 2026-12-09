"use client";

import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { BriefingFields } from "@/components/admin/briefing-fields";
import { emptyCivicBriefing, type CivicBriefingKey } from "@/lib/civic-briefing";
import { topicMetadataSchema, type TopicMetadataInput } from "@/schemas/admin";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

const emptyForm: TopicMetadataInput = {
  fileNumber: "",
  department: "",
  title: "",
  description: "",
  resolutionUrl: "",
  briefing: emptyCivicBriefing(),
  opensAt: "",
  closesAt: "",
};

const inputClass =
  "mt-2 h-11 w-full rounded-full border bg-[#ececec] px-4 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring";

type ExpedienteDialogProps = {
  open: boolean;
  topicId: string;
  initial: TopicMetadataInput;
  onClose: () => void;
};

function fieldMessage(issues: { path: PropertyKey[]; message: string }[], name: keyof TopicMetadataInput) {
  return issues.find((issue) => issue.path[0] === name)?.message ?? null;
}

export function ExpedienteDialog({ open, topicId, initial, onClose }: ExpedienteDialogProps) {
  const router = useRouter();
  const titleId = useId();
  const firstField = useRef<HTMLInputElement>(null);
  const wasOpen = useRef(false);
  const initialRef = useRef(initial ?? emptyForm);
  initialRef.current = initial ?? emptyForm;
  const [values, setValues] = useState<TopicMetadataInput>(initial ?? emptyForm);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof TopicMetadataInput, string>>>({});
  const [briefingErrors, setBriefingErrors] = useState<Partial<Record<CivicBriefingKey, string>>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (open && !wasOpen.current) {
      setValues(initialRef.current);
      setFieldErrors({});
      setBriefingErrors({});
      setFormError(null);
      setPending(false);
    }
    wasOpen.current = open;
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const frame = window.requestAnimationFrame(() => firstField.current?.focus());
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape" && !pending) onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose, pending]);

  if (!open) return null;

  function update(name: keyof TopicMetadataInput, value: string) {
    setValues((current) => ({ ...current, [name]: value }));
    setFieldErrors((current) => ({ ...current, [name]: undefined }));
  }

  function updateBriefing(key: CivicBriefingKey, value: string) {
    setValues((current) => ({ ...current, briefing: { ...current.briefing, [key]: value } }));
    setBriefingErrors((current) => ({ ...current, [key]: undefined }));
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = topicMetadataSchema.safeParse(values);
    if (!parsed.success) {
      setFieldErrors({
        fileNumber: fieldMessage(parsed.error.issues, "fileNumber") ?? undefined,
        department: fieldMessage(parsed.error.issues, "department") ?? undefined,
        title: fieldMessage(parsed.error.issues, "title") ?? undefined,
        description: fieldMessage(parsed.error.issues, "description") ?? undefined,
        resolutionUrl: fieldMessage(parsed.error.issues, "resolutionUrl") ?? undefined,
        opensAt: fieldMessage(parsed.error.issues, "opensAt") ?? undefined,
        closesAt: fieldMessage(parsed.error.issues, "closesAt") ?? undefined,
      });
      setBriefingErrors({
        summary: parsed.error.issues.find((issue) => issue.path[0] === "briefing" && issue.path[1] === "summary")?.message,
        measures: parsed.error.issues.find((issue) => issue.path[0] === "briefing" && issue.path[1] === "measures")?.message,
        strengths: parsed.error.issues.find((issue) => issue.path[0] === "briefing" && issue.path[1] === "strengths")?.message,
        weaknesses: parsed.error.issues.find((issue) => issue.path[0] === "briefing" && issue.path[1] === "weaknesses")?.message,
        affected: parsed.error.issues.find((issue) => issue.path[0] === "briefing" && issue.path[1] === "affected")?.message,
        impact: parsed.error.issues.find((issue) => issue.path[0] === "briefing" && issue.path[1] === "impact")?.message,
        calendar: parsed.error.issues.find((issue) => issue.path[0] === "briefing" && issue.path[1] === "calendar")?.message,
        legalBasis: parsed.error.issues.find((issue) => issue.path[0] === "briefing" && issue.path[1] === "legalBasis")?.message,
      });
      setFormError(null);
      return;
    }

    setPending(true);
    setFormError(null);
    try {
      const response = await fetch(`/api/admin/topics/${topicId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const body = (await response.json().catch(() => null)) as { id?: string; error?: string } | null;
      if (!response.ok || !body?.id) {
        setFormError(body?.error ?? "No se ha podido guardar el expediente.");
        return;
      }
      router.refresh();
      onClose();
    } catch {
      setFormError("No se ha podido guardar el expediente.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !pending) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="tile max-h-[90dvh] w-full max-w-xl overflow-y-auto p-6"
      >
        <p className="text-sm font-medium text-highlight-ink">Expediente</p>
        <h2 id={titleId} className="mt-2 text-2xl font-medium tracking-[-0.04em]">
          Editar expediente
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Los cambios no modifican el estado del plazo. Para abrirlo o cerrarlo usa los controles del expediente.
        </p>
        <form onSubmit={onSubmit} className="mt-5 space-y-4" noValidate>
          <Field label="Número de expediente" error={fieldErrors.fileNumber} htmlFor="file-number">
            <input
              ref={firstField}
              id="file-number"
              value={values.fileNumber}
              onChange={(event) => update("fileNumber", event.target.value)}
              className={inputClass}
              autoComplete="off"
              aria-required="true"
              aria-invalid={Boolean(fieldErrors.fileNumber)}
            />
          </Field>
          <Field label="Órgano o concejalía convocante" error={fieldErrors.department} htmlFor="department">
            <input
              id="department"
              value={values.department}
              onChange={(event) => update("department", event.target.value)}
              className={inputClass}
              autoComplete="organization"
              aria-required="true"
              aria-invalid={Boolean(fieldErrors.department)}
            />
          </Field>
          <Field label="Título de la norma" error={fieldErrors.title} htmlFor="topic-title">
            <input
              id="topic-title"
              value={values.title}
              onChange={(event) => update("title", event.target.value)}
              className={inputClass}
              aria-required="true"
              aria-invalid={Boolean(fieldErrors.title)}
            />
          </Field>
          <Field label="Contexto de la consulta" error={fieldErrors.description} htmlFor="topic-description">
            <Textarea
              id="topic-description"
              value={values.description}
              onChange={(event) => update("description", event.target.value)}
              className="mt-2"
              aria-required="true"
              aria-invalid={Boolean(fieldErrors.description)}
            />
          </Field>
          <Field label="Resolución o decreto de inicio" error={fieldErrors.resolutionUrl} htmlFor="resolution-url">
            <input
              id="resolution-url"
              type="url"
              inputMode="url"
              value={values.resolutionUrl}
              placeholder="https://sede.ejemplo.local/decreto"
              onChange={(event) => update("resolutionUrl", event.target.value)}
              className={inputClass}
              aria-invalid={Boolean(fieldErrors.resolutionUrl)}
            />
          </Field>
          <details open className="rounded-[1.35rem] bg-[#ececec] px-4 py-4">
            <summary className="cursor-pointer text-sm font-semibold">Ficha para la ciudadanía</summary>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              Resumen, medidas concretas, puntos fuertes y débiles y el resto de apartados. Se pueden completar también
              después, en Documentación.
            </p>
            <div className="mt-4">
              <BriefingFields values={values.briefing} errors={briefingErrors} onChange={updateBriefing} disabled={pending} />
            </div>
          </details>
          <p className="text-xs text-muted-foreground">Hora oficial de Madrid.</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Apertura oficial" error={fieldErrors.opensAt} htmlFor="opens-at">
              <input
                id="opens-at"
                type="datetime-local"
                value={values.opensAt}
                onChange={(event) => update("opensAt", event.target.value)}
                className={inputClass}
                aria-required="true"
                aria-invalid={Boolean(fieldErrors.opensAt)}
              />
            </Field>
            <Field label="Cierre oficial" error={fieldErrors.closesAt} htmlFor="closes-at">
              <input
                id="closes-at"
                type="datetime-local"
                value={values.closesAt}
                onChange={(event) => update("closesAt", event.target.value)}
                className={inputClass}
                aria-required="true"
                aria-invalid={Boolean(fieldErrors.closesAt)}
              />
            </Field>
          </div>
          {formError ? (
            <p className="text-sm text-destructive" role="alert">
              {formError}
            </p>
          ) : null}
          <div className="flex flex-wrap justify-end gap-2 pt-1">
            <Button type="button" variant="outline" onClick={onClose} disabled={pending}>
              Cancelar
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? "Guardando…" : "Guardar cambios"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Field({
  label,
  htmlFor,
  error,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="text-sm font-semibold">
        {label}
      </label>
      {children}
      {error ? (
        <p className="mt-1.5 text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function ExpedienteEditor({
  topicId,
  initial,
}: {
  topicId: string;
  initial: TopicMetadataInput;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button type="button" variant="outline" className="h-8 px-3" onClick={() => setOpen(true)}>
        Editar expediente
      </Button>
      <ExpedienteDialog open={open} topicId={topicId} initial={initial} onClose={() => setOpen(false)} />
    </>
  );
}
