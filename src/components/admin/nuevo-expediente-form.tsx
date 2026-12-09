"use client";

import { useRef, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BriefingFields } from "@/components/admin/briefing-fields";
import { emptyCivicBriefing, type CivicBriefingKey } from "@/lib/civic-briefing";
import { topicMetadataSchema, type TopicMetadataInput } from "@/schemas/admin";
import { Button, buttonVariants } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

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

const steps = [
  { label: "Datos del expediente", hint: "Identificación, objeto y plazo oficial." },
  { label: "Ficha para la ciudadanía", hint: "Resumen, medidas, puntos fuertes y débiles." },
] as const;

const inputClass =
  "h-11 w-full rounded-2xl border-0 bg-[#ececec] px-4 text-sm outline-none [color-scheme:light] focus-visible:ring-2 focus-visible:ring-ring/50 dark:[color-scheme:dark] [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-60";

const areaClass =
  "mt-0 min-h-28 rounded-2xl border-0 bg-[#ececec] px-4 py-3 shadow-none [color-scheme:light] focus-visible:ring-ring/50 dark:[color-scheme:dark]";

const identityFields = ["fileNumber", "department", "title", "description", "resolutionUrl", "opensAt", "closesAt"] as const;

function fieldMessage(issues: { path: PropertyKey[]; message: string }[], name: keyof TopicMetadataInput) {
  return issues.find((issue) => issue.path[0] === name)?.message ?? null;
}

export function NuevoExpedienteForm() {
  const router = useRouter();
  const firstField = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState(0);
  const [values, setValues] = useState<TopicMetadataInput>(emptyForm);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof TopicMetadataInput, string>>>({});
  const [briefingErrors, setBriefingErrors] = useState<Partial<Record<CivicBriefingKey, string>>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  function update(name: keyof TopicMetadataInput, value: string) {
    setValues((current) => ({ ...current, [name]: value }));
    setFieldErrors((current) => ({ ...current, [name]: undefined }));
  }

  function updateBriefing(key: CivicBriefingKey, value: string) {
    setValues((current) => ({ ...current, briefing: { ...current.briefing, [key]: value } }));
    setBriefingErrors((current) => ({ ...current, [key]: undefined }));
  }

  function applyIssues(issues: { path: PropertyKey[]; message: string }[]) {
    setFieldErrors({
      fileNumber: fieldMessage(issues, "fileNumber") ?? undefined,
      department: fieldMessage(issues, "department") ?? undefined,
      title: fieldMessage(issues, "title") ?? undefined,
      description: fieldMessage(issues, "description") ?? undefined,
      resolutionUrl: fieldMessage(issues, "resolutionUrl") ?? undefined,
      opensAt: fieldMessage(issues, "opensAt") ?? undefined,
      closesAt: fieldMessage(issues, "closesAt") ?? undefined,
    });
    setBriefingErrors({
      summary: issues.find((issue) => issue.path[0] === "briefing" && issue.path[1] === "summary")?.message,
      measures: issues.find((issue) => issue.path[0] === "briefing" && issue.path[1] === "measures")?.message,
      strengths: issues.find((issue) => issue.path[0] === "briefing" && issue.path[1] === "strengths")?.message,
      weaknesses: issues.find((issue) => issue.path[0] === "briefing" && issue.path[1] === "weaknesses")?.message,
      affected: issues.find((issue) => issue.path[0] === "briefing" && issue.path[1] === "affected")?.message,
      impact: issues.find((issue) => issue.path[0] === "briefing" && issue.path[1] === "impact")?.message,
      calendar: issues.find((issue) => issue.path[0] === "briefing" && issue.path[1] === "calendar")?.message,
      legalBasis: issues.find((issue) => issue.path[0] === "briefing" && issue.path[1] === "legalBasis")?.message,
    });
  }

  function continueToBriefing() {
    const parsed = topicMetadataSchema.safeParse(values);
    if (!parsed.success) {
      const blocking = parsed.error.issues.filter((issue) => identityFields.includes(issue.path[0] as (typeof identityFields)[number]));
      if (blocking.length > 0) {
        applyIssues(blocking);
        setFormError(null);
        return;
      }
    }
    setFieldErrors({});
    setFormError(null);
    setStep(1);
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step === 0) {
      continueToBriefing();
      return;
    }
    const parsed = topicMetadataSchema.safeParse(values);
    if (!parsed.success) {
      applyIssues(parsed.error.issues);
      const identityIssue = parsed.error.issues.some((issue) =>
        identityFields.includes(issue.path[0] as (typeof identityFields)[number]),
      );
      if (identityIssue) setStep(0);
      setFormError(null);
      return;
    }

    setPending(true);
    setFormError(null);
    try {
      const response = await fetch("/api/admin/topics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const body = (await response.json().catch(() => null)) as { id?: string; error?: string } | null;
      if (!response.ok || !body?.id) {
        setFormError(body?.error ?? "No se ha podido guardar el expediente.");
        return;
      }
      router.push(`/admin/topics/${body.id}/documentacion`);
      router.refresh();
    } catch {
      setFormError("No se ha podido guardar el expediente.");
    } finally {
      setPending(false);
    }
  }

  return (
    <article className="flex w-full flex-col gap-8">
      <header className="flex flex-wrap items-start justify-between gap-x-8 gap-y-3">
        <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
          El trámite se crea en borrador. Al terminar pasarás a Documentación para adjuntar los archivos que la
          ciudadanía leerá dentro de la consulta.
        </p>
        <Link href="/admin/consultas" className={cn(buttonVariants({ variant: "outline" }), "shrink-0")}>
          Volver a consultas
        </Link>
      </header>

      <form onSubmit={onSubmit} className="tile px-5 py-6 sm:px-8 sm:py-8" noValidate>
        <ol className="grid gap-3 sm:grid-cols-2">
          {steps.map((item, index) => {
            const current = index === step;
            return (
              <li key={item.label}>
                <button
                  type="button"
                  className={cn(
                    "flex w-full items-start gap-3 rounded-2xl px-4 py-3.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
                    current ? "bg-accent" : "bg-[#ececec]",
                  )}
                  aria-current={current ? "step" : undefined}
                  onClick={() => {
                    if (index === 0) setStep(0);
                    if (index === 1) continueToBriefing();
                  }}
                >
                  <span
                    className={cn(
                      "terminal-numeric flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-medium",
                      current ? "bg-white text-accent-foreground" : "bg-white text-muted-foreground",
                    )}
                  >
                    {index + 1}
                  </span>
                  <span className="min-w-0 pt-0.5">
                    <span className="block text-sm font-semibold">{item.label}</span>
                    <span className="mt-1 block text-xs leading-5 text-muted-foreground">{item.hint}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>

        <div className="mt-8">
          {step === 0 ? (
            <div className="grid gap-x-6 gap-y-6 lg:grid-cols-2">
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
              <Field label="Título de la norma" error={fieldErrors.title} htmlFor="topic-title" className="lg:col-span-2">
                <input
                  id="topic-title"
                  value={values.title}
                  onChange={(event) => update("title", event.target.value)}
                  className={inputClass}
                  aria-required="true"
                  aria-invalid={Boolean(fieldErrors.title)}
                />
              </Field>
              <Field
                label="Contexto de la consulta"
                error={fieldErrors.description}
                htmlFor="topic-description"
                className="lg:col-span-2"
              >
                <Textarea
                  id="topic-description"
                  value={values.description}
                  onChange={(event) => update("description", event.target.value)}
                  className={areaClass}
                  aria-required="true"
                  aria-invalid={Boolean(fieldErrors.description)}
                />
              </Field>
              <Field
                label="Resolución o decreto de inicio"
                error={fieldErrors.resolutionUrl}
                htmlFor="resolution-url"
                className="lg:col-span-2"
              >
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
              <div className="grid gap-x-6 gap-y-6 sm:grid-cols-2 lg:col-span-2">
                <p className="text-xs leading-5 text-muted-foreground sm:col-span-2">Hora oficial de Madrid.</p>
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
            </div>
          ) : (
            <BriefingFields values={values.briefing} errors={briefingErrors} onChange={updateBriefing} disabled={pending} />
          )}
        </div>

        {formError ? (
          <p className="mt-6 text-sm text-destructive" role="alert">
            {formError}
          </p>
        ) : null}

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
          {step === 0 ? (
            <Link href="/admin/consultas" className={cn(buttonVariants({ variant: "outline" }))}>
              Cancelar
            </Link>
          ) : (
            <Button type="button" variant="outline" onClick={() => setStep(0)} disabled={pending}>
              Volver a los datos
            </Button>
          )}
          <Button type="submit" disabled={pending}>
            {pending ? "Guardando…" : step === 0 ? "Continuar con la ficha" : "Crear borrador"}
          </Button>
        </div>
      </form>
    </article>
  );
}

function Field({
  label,
  htmlFor,
  error,
  className,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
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
