"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LEGAL_AXIS_OPTIONS, legalAxisLabel } from "@/lib/legal-axis";
import { formatDateTime } from "@/lib/format-date";
import { REJECTION_REASONS, rejectionReasonLabel } from "@/lib/rejection-reasons";
import type { LegalAxis, RejectionReason, StatementStatus } from "@/types/domain";
import { Button } from "@/components/ui/button";

type Proposal = {
  id: string;
  content: string;
  status: StatementStatus;
  legalAxis: LegalAxis | null;
  rejectionReason: RejectionReason | null;
  pendingReason: RejectionReason | null;
  pendingBy: string | null;
  createdAt: string;
};

export function ModerationInbox({ topicId, proposals }: { topicId: string; proposals: Proposal[] }) {
  const router = useRouter();
  const [openId, setOpenId] = useState<string | null>(null);
  const [mode, setMode] = useState<"approve" | "reject" | null>(null);
  const [axis, setAxis] = useState<LegalAxis | "">("");
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const pending = proposals
    .filter((proposal) => proposal.status === "pending_moderation")
    .sort((left, right) => left.createdAt.localeCompare(right.createdAt));
  const approved = proposals
    .filter((proposal) => proposal.status === "approved")
    .sort((left, right) => right.createdAt.localeCompare(left.createdAt));
  const rejected = proposals
    .filter((proposal) => proposal.status === "rejected")
    .sort((left, right) => right.createdAt.localeCompare(left.createdAt));

  function toggle(id: string, next: "approve" | "reject") {
    if (openId === id && mode === next) {
      setOpenId(null);
      setMode(null);
      return;
    }
    setOpenId(id);
    setMode(next);
    setAxis("");
    setError(null);
  }

  async function moderate(
    statementId: string,
    body: { decision: "approve"; legalAxis: LegalAxis } | { decision: "reject"; reason: RejectionReason },
  ) {
    setPendingId(statementId);
    setError(null);
    try {
      const response = await fetch(`/api/admin/topics/${topicId}/statements/${statementId}/moderation`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const payload = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) {
        setError(payload?.error ?? "No se ha podido moderar la propuesta.");
        return;
      }
      setOpenId(null);
      setMode(null);
      setAxis("");
      router.refresh();
    } catch {
      setError("No se ha podido moderar la propuesta.");
    } finally {
      setPendingId(null);
    }
  }

  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold tracking-tight">Moderación de propuestas</h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">
          {pending.length === 0
            ? "No hay propuestas pendientes. Aprobar incorpora la frase a la rueda de votación. Descartar la archiva con una causa tasada: no se muestra al censo ni entra en el cálculo."
            : pending.length === 1
              ? "Hay 1 propuesta pendiente. Aprobarla exige un apartado del artículo 133.1 y la incorpora al momento a la rueda. Descartarla exige una causa y la archiva."
              : `Hay ${pending.length} propuestas pendientes. Aprobar exige un apartado del artículo 133.1. Descartar exige una causa tasada y archiva la propuesta fuera del censo y del cálculo.`}
        </p>
      </div>
      <p className="text-sm leading-relaxed text-muted-foreground">
        Quien modera es la persona de la sesión de administración. Aprobar o descartar queda hecho en ese momento.
      </p>
      {error ? (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}
      {pending.length === 0 ? (
        <p className="tile px-4 py-5 text-sm text-muted-foreground">La bandeja de pendientes está vacía.</p>
      ) : (
        <ul className="grid items-start gap-3 lg:grid-cols-2">
          {pending.map((proposal) => {
            const busy = pendingId === proposal.id;
            const expanded = openId === proposal.id;
            return (
              <li key={proposal.id} className="tile px-4 py-4">
                <p className="text-sm leading-relaxed">{proposal.content}</p>
                <p className="mt-2 text-xs text-muted-foreground">
                  Enviada {proposal.createdAt ? formatDateTime(proposal.createdAt) : "sin fecha"} · {proposal.content.length} caracteres
                </p>
                <div className="mt-4 space-y-3">
                  <div className="flex flex-wrap gap-2">
                    <Button type="button" disabled={busy} onClick={() => toggle(proposal.id, "approve")}>
                      Aprobar
                    </Button>
                    <Button type="button" variant="outline" disabled={busy} onClick={() => toggle(proposal.id, "reject")}>
                      Descartar
                    </Button>
                  </div>
                  {expanded && mode === "approve" ? (
                    <div className="space-y-2">
                      <label className="block text-sm" htmlFor={`axis-${proposal.id}`}>
                        <span className="font-semibold">Apartado del artículo 133.1</span>
                      </label>
                      <select
                        id={`axis-${proposal.id}`}
                        aria-label={`Apartado jurídico para aprobar: ${proposal.content}`}
                        value={axis}
                        disabled={busy}
                        onChange={(event) => setAxis(event.target.value as LegalAxis | "")}
                        className="h-11 w-full rounded-full border bg-[#ececec] px-4 text-sm"
                      >
                        <option value="">Elige el apartado</option>
                        {LEGAL_AXIS_OPTIONS.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.article} · {option.label}
                          </option>
                        ))}
                      </select>
                      <Button
                        type="button"
                        disabled={busy || axis === ""}
                        onClick={() => {
                          if (!axis) return;
                          void moderate(proposal.id, { decision: "approve", legalAxis: axis });
                        }}
                      >
                        Confirmar aprobación
                      </Button>
                    </div>
                  ) : null}
                  {expanded && mode === "reject" ? (
                    <div className="space-y-2">
                      <p className="text-sm font-semibold">Causa administrativa del descarte</p>
                      <div className="flex flex-col gap-2">
                        {REJECTION_REASONS.map((reason) => (
                          <Button
                            key={reason.value}
                            type="button"
                            variant="outline"
                            disabled={busy}
                            onClick={() => moderate(proposal.id, { decision: "reject", reason: reason.value })}
                          >
                            {reason.label}
                          </Button>
                        ))}
                      </div>
                    </div>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <section className="space-y-3">
        <h3 className="text-base font-semibold tracking-tight">En la rueda de votación</h3>
        {approved.length === 0 ? (
          <p className="text-sm text-muted-foreground">Ninguna propuesta ciudadana está aprobada.</p>
        ) : (
          <ul className="tile divide-y overflow-hidden">
            {approved.map((proposal) => (
              <li key={proposal.id} className="px-4 py-3">
                <p className="text-sm leading-relaxed">{proposal.content}</p>
                <p className="mt-1 text-xs text-[#146C36]">Aprobada · {legalAxisLabel(proposal.legalAxis)}</p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-3">
        <h3 className="text-base font-semibold tracking-tight">Archivo interno de descartes</h3>
        <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">
          Estas propuestas quedan en el expediente con su causa. No se muestran al censo y no entran en el cálculo analítico.
        </p>
        {rejected.length === 0 ? (
          <p className="text-sm text-muted-foreground">No hay propuestas descartadas.</p>
        ) : (
          <ul className="tile divide-y overflow-hidden">
            {rejected.map((proposal) => (
              <li key={proposal.id} className="px-4 py-3">
                <p className="text-sm leading-relaxed">{proposal.content}</p>
                <p className="mt-1 text-xs text-[#9F1239]">
                  Descartada · {rejectionReasonLabel(proposal.rejectionReason)} · enviada{" "}
                  {proposal.createdAt ? formatDateTime(proposal.createdAt) : "sin fecha"} · {proposal.content.length} caracteres
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </section>
  );
}
