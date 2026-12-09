"use client";

import { useState } from "react";
import { ConsultationDossier } from "@/components/deliberation/consultation-dossier";
import { ProvisionalAgreements } from "@/components/deliberation/provisional-agreements";
import { Button } from "@/components/ui/button";
import { formatOfficialInstant } from "@/lib/format-date";
import type { PriorBriefing } from "@/lib/prior-briefing";

export function ClosedConsultation({
  briefing,
  part = "informacion",
}: {
  briefing: PriorBriefing;
  part?: "informacion" | "acuerdos" | "informe";
}) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function download() {
    setPending(true);
    setError(null);
    try {
      const response = await fetch(`/api/topic/${briefing.id}/report`);
      if (!response.ok) {
        const body = (await response.json().catch(() => null)) as { error?: string } | null;
        setError(body?.error ?? "No se ha podido descargar el informe.");
        return;
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      const named = response.headers.get("Content-Disposition")?.match(/filename="([^"]+)"/)?.[1];
      link.download = named || "informe-consulta-previa.pdf";
      link.click();
      URL.revokeObjectURL(url);
    } catch {
      setError("No se ha podido descargar el informe.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex w-full flex-col gap-3">
      <div className={part === "informe" ? "grid items-start gap-3 lg:grid-cols-2" : "contents"}>
      <header className="tile px-5 py-4">
        <p className="text-sm font-medium text-muted-foreground">Trámite finalizado</p>
        <p className="mt-2 text-sm text-muted-foreground">
          {briefing.fileNumber ? `Expediente ${briefing.fileNumber}` : "Expediente sin número"}
          {briefing.department ? ` · ${briefing.department}` : ""}
        </p>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          La mesa de votación está cerrada. El plazo terminó el {formatOfficialInstant(briefing.closesAt)}.
        </p>
      </header>

      {part === "acuerdos" ? <ProvisionalAgreements topicId={briefing.id} closed /> : null}

      {part === "informe" ? (
        <section className="tile px-6 py-5">
          <h2 className="text-sm font-semibold">Informe administrativo</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Documento de retorno del artículo 133.1. Recoge el resultado del trámite y no sustituye la firma del
            instructor.
          </p>
          <Button type="button" className="mt-4" disabled={pending} onClick={() => void download()}>
            {pending ? "Preparando el informe…" : "Descargar el informe"}
          </Button>
          {error ? (
            <p className="mt-2 text-sm text-destructive" role="alert">
              {error}
            </p>
          ) : null}
        </section>
      ) : null}
      </div>

      {part === "informacion" ? (
        <div className="flex flex-col gap-3">
          <ConsultationDossier briefing={briefing} />
          <section className="tile px-5 py-4 text-sm leading-relaxed">
            <h2 className="text-sm font-semibold">Memoria del trámite</h2>
            {briefing.resolutionUrl ? (
              <a href={briefing.resolutionUrl} className="mt-2 inline-block underline underline-offset-2" target="_blank" rel="noreferrer">
                Decreto o resolución de inicio del trámite
              </a>
            ) : (
              <p className="mt-2 text-muted-foreground">El decreto o la resolución de inicio no consta en el expediente.</p>
            )}
          </section>
          {briefing.axes.map((axis) => (
            <section key={axis.key} className="tile px-5 py-4 text-sm leading-relaxed">
              <h2 className="font-semibold">{axis.heading}</h2>
              <p className="mt-2 text-muted-foreground">{axis.text || "Este apartado no consta."}</p>
            </section>
          ))}
          <section className="tile px-5 py-4 text-sm leading-relaxed text-muted-foreground">
            <h2 className="font-semibold text-foreground">Garantías cívicas</h2>
            <p className="mt-2">{briefing.guarantees}</p>
          </section>
        </div>
      ) : null}
    </div>
  );
}
