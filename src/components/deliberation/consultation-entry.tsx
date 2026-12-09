"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ClosedConsultation } from "@/components/deliberation/closed-consultation";
import { ConsultationDossier } from "@/components/deliberation/consultation-dossier";
import { DeliberationDesk } from "@/components/deliberation/deliberation-desk";
import { ProvisionalAgreements } from "@/components/deliberation/provisional-agreements";
import { Button } from "@/components/ui/button";
import { formatOfficialInstant } from "@/lib/format-date";
import type { CitizenVista } from "@/lib/citizen-nav";
import type { PriorBriefing } from "@/lib/prior-briefing";

function seenKey(topicId: string) {
  return `agora-context-seen:${topicId}`;
}

export function ConsultationEntry({
  briefing,
  closed,
  alreadyRead,
  vista,
}: {
  briefing: PriorBriefing;
  closed: boolean;
  alreadyRead: boolean;
  vista: CitizenVista;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (closed) {
    const part = vista === "acuerdos" || vista === "informe" ? vista : "informacion";
    return <ClosedConsultation briefing={briefing} part={part} />;
  }

  if (vista === "acuerdos") {
    return (
      <article className="flex w-full flex-col gap-3">
        <header className="tile px-5 py-4">
          <p className="text-sm font-medium text-highlight-ink">Acuerdos provisionales</p>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            El acuerdo se calcula con las respuestas vigentes. Puedes cambiar la tuya hasta el cierre.
          </p>
        </header>
        <ProvisionalAgreements topicId={briefing.id} />
      </article>
    );
  }

  if (vista === "informe") {
    return (
      <article className="grid items-start gap-3 lg:grid-cols-2">
        <header className="tile px-5 py-4">
          <p className="text-sm font-medium text-muted-foreground">Todavía en plazo</p>
        </header>
        <section className="tile px-6 py-5">
          <h2 className="text-sm font-semibold">Informe administrativo</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            El informe se publica cuando el ayuntamiento cierra la consulta. Mientras sigue abierta, la participación
            está en la mesa de votación.
          </p>
          <Button type="button" className="mt-4" onClick={() => router.push(`/consultas/${briefing.id}?vista=deliberar`)}>
            Ir a deliberar
          </Button>
        </section>
      </article>
    );
  }

  if (vista === "deliberar" && alreadyRead) {
    return (
      <DeliberationDesk
        topicId={briefing.id}
        title={briefing.title}
        status="active"
        documents={briefing.documents}
        onShowBriefing={() => router.push(`/consultas/${briefing.id}?vista=informacion`)}
      />
    );
  }

  async function enterDesk() {
    setPending(true);
    setError(null);
    try {
      const response = await fetch(`/api/topic/${briefing.id}/reading`, { method: "POST" });
      const body = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) {
        setError(body?.error ?? "No se ha registrado la lectura.");
        return;
      }
      sessionStorage.setItem(seenKey(briefing.id), "1");
      router.push(`/consultas/${briefing.id}?vista=deliberar`);
    } catch {
      setError("No se ha registrado la lectura.");
    } finally {
      setPending(false);
    }
  }

  const period = `${formatOfficialInstant(briefing.opensAt)} – ${formatOfficialInstant(briefing.closesAt)}`;

  return (
    <article className="flex w-full flex-col gap-3">
      <header className="tile px-5 py-4">
        <p className="text-sm font-medium text-highlight-ink">Información previa · art. 133.1 LPAC</p>
        <dl className="mt-4 space-y-4">
          <div>
            <dt className="text-xs text-muted-foreground">Órgano convocante</dt>
            <dd className="mt-1 text-base font-medium">{briefing.department || "No consta"}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Título de la norma</dt>
            <dd className="mt-1 text-base font-medium">{briefing.title}</dd>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-xs text-muted-foreground">Expediente</dt>
              <dd className="terminal-numeric mt-1 text-sm font-medium">{briefing.fileNumber || "No consta"}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Plazo de participación</dt>
              <dd className="mt-1 text-sm font-medium">{period}</dd>
            </div>
          </div>
        </dl>
      </header>
      <aside className="tile px-5 py-4">
        <h2 className="text-sm font-semibold">Garantías cívicas</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{briefing.guarantees}</p>
      </aside>

      <ConsultationDossier briefing={briefing} />

      <section className="space-y-3" aria-labelledby="prior-context">
        <h2 id="prior-context" className="px-1 text-sm font-semibold">
          Memoria del trámite
        </h2>
        <p className="px-1 text-sm">
          {briefing.resolutionUrl ? (
            <a href={briefing.resolutionUrl} className="underline underline-offset-2" target="_blank" rel="noreferrer">
              Decreto o resolución de inicio del trámite
            </a>
          ) : (
            <span className="text-muted-foreground">El decreto o la resolución de inicio no consta en el expediente.</span>
          )}
        </p>
        {briefing.rectification ? (
          <div className="tile px-5 py-4">
            <h3 className="text-sm font-semibold">Rectificación posterior a la apertura</h3>
            <p className="mt-2 text-sm leading-relaxed">{briefing.rectification}</p>
          </div>
        ) : null}
        <div className="flex flex-col gap-3">
          {briefing.axes.map((axis) => (
            <article key={axis.key} className="tile px-5 py-4">
              <h3 className="text-sm font-semibold">{axis.heading}</h3>
              <p className="mt-1 text-xs text-muted-foreground">{axis.article}</p>
              {axis.text ? (
                <p className="mt-2 text-sm leading-relaxed">{axis.text}</p>
              ) : (
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  Este apartado no consta todavía en la memoria del ayuntamiento.
                </p>
              )}
            </article>
          ))}
        </div>
      </section>

      <div className="flex flex-col gap-2">
        <Button type="button" size="lg" className="h-12 w-full sm:w-fit" disabled={pending} onClick={() => void enterDesk()}>
          {pending ? "Registrando la lectura…" : "Comenzar a votar"}
        </Button>
        {error ? (
          <p className="text-sm text-destructive" role="alert">
            {error}
          </p>
        ) : null}
      </div>
    </article>
  );
}
