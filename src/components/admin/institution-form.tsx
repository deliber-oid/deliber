"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { institutionSettingsSchema, type InstitutionSettingsInput } from "@/schemas/admin";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

const inputClass =
  "mt-2 h-11 w-full rounded-full border bg-[#ececec] px-4 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring";

function fieldMessage(issues: { path: PropertyKey[]; message: string }[], name: keyof InstitutionSettingsInput) {
  return issues.find((issue) => issue.path[0] === name)?.message ?? null;
}

export function InstitutionForm({ initial }: { initial: InstitutionSettingsInput }) {
  const router = useRouter();
  const [values, setValues] = useState(initial);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof InstitutionSettingsInput, string>>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [pending, setPending] = useState(false);

  function update(name: keyof InstitutionSettingsInput, value: string) {
    setValues((current) => ({ ...current, [name]: value }));
    setFieldErrors((current) => ({ ...current, [name]: undefined }));
    setSaved(false);
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = institutionSettingsSchema.safeParse(values);
    if (!parsed.success) {
      setFieldErrors({
        officialName: fieldMessage(parsed.error.issues, "officialName") ?? undefined,
        coatOfArmsUrl: fieldMessage(parsed.error.issues, "coatOfArmsUrl") ?? undefined,
        electronicOfficeUrl: fieldMessage(parsed.error.issues, "electronicOfficeUrl") ?? undefined,
        registryUrl: fieldMessage(parsed.error.issues, "registryUrl") ?? undefined,
        privacyText: fieldMessage(parsed.error.issues, "privacyText") ?? undefined,
      });
      setFormError(null);
      setSaved(false);
      return;
    }

    setPending(true);
    setFormError(null);
    try {
      const response = await fetch("/api/admin/institution", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const body = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) {
        setFormError(body?.error ?? "No se han podido guardar los ajustes.");
        return;
      }
      setSaved(true);
      router.refresh();
    } catch {
      setFormError("No se han podido guardar los ajustes.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="tile flex w-full flex-col gap-4 px-5 py-6">
      <label className="text-sm font-semibold" htmlFor="official-name">
        Denominación oficial
        <input
          id="official-name"
          value={values.officialName}
          onChange={(event) => update("officialName", event.target.value)}
          className={inputClass}
          autoComplete="organization"
          required
        />
      </label>
      {fieldErrors.officialName ? <p className="text-sm text-destructive">{fieldErrors.officialName}</p> : null}

      <label className="text-sm font-semibold" htmlFor="coat-of-arms">
        Escudo institucional
        <input
          id="coat-of-arms"
          value={values.coatOfArmsUrl}
          onChange={(event) => update("coatOfArmsUrl", event.target.value)}
          placeholder="https://"
          className={inputClass}
          inputMode="url"
        />
      </label>
      {fieldErrors.coatOfArmsUrl ? <p className="text-sm text-destructive">{fieldErrors.coatOfArmsUrl}</p> : null}
      {values.coatOfArmsUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={values.coatOfArmsUrl}
          alt="Escudo institucional"
          className="h-16 w-16 rounded-2xl bg-white object-contain"
        />
      ) : null}

      <label className="text-sm font-semibold" htmlFor="sede">
        Sede electrónica
        <input
          id="sede"
          value={values.electronicOfficeUrl}
          onChange={(event) => update("electronicOfficeUrl", event.target.value)}
          placeholder="https://"
          className={inputClass}
          inputMode="url"
        />
      </label>
      {fieldErrors.electronicOfficeUrl ? (
        <p className="text-sm text-destructive">{fieldErrors.electronicOfficeUrl}</p>
      ) : null}

      <label className="text-sm font-semibold" htmlFor="registry">
        Registro electrónico
        <input
          id="registry"
          value={values.registryUrl}
          onChange={(event) => update("registryUrl", event.target.value)}
          placeholder="https://"
          className={inputClass}
          inputMode="url"
        />
      </label>
      {fieldErrors.registryUrl ? <p className="text-sm text-destructive">{fieldErrors.registryUrl}</p> : null}

      <label className="text-sm font-semibold" htmlFor="privacy-text">
        Texto legal de privacidad
        <Textarea
          id="privacy-text"
          value={values.privacyText}
          onChange={(event) => update("privacyText", event.target.value)}
          className="mt-2 min-h-40"
        />
      </label>
      {fieldErrors.privacyText ? <p className="text-sm text-destructive">{fieldErrors.privacyText}</p> : null}

      {formError ? (
        <p className="text-sm text-destructive" role="alert">
          {formError}
        </p>
      ) : null}
      {saved ? (
        <p className="text-sm text-muted-foreground" role="status">
          Ajustes guardados para el ayuntamiento.
        </p>
      ) : null}
      <div>
        <Button type="submit" disabled={pending}>
          {pending ? "Guardando…" : "Guardar la entidad"}
        </Button>
      </div>
    </form>
  );
}
