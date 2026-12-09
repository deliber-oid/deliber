"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MIN_APPROVED_STATEMENTS } from "@/lib/topic-lifecycle";
import type { TopicStatus } from "@/types/domain";
import { Button } from "@/components/ui/button";

export function TopicStateMachine({
  topicId,
  status,
  approvedStatements,
  memoryReady,
}: {
  topicId: string;
  status: TopicStatus;
  approvedStatements: number;
  memoryReady: boolean;
}) {
  const router = useRouter();
  const [confirming, setConfirming] = useState<null | "active" | "closed">(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const canActivate = status === "draft" && approvedStatements >= MIN_APPROVED_STATEMENTS && memoryReady;

  async function commit(next: "active" | "closed") {
    setPending(true);
    setError(null);
    try {
      const response = await fetch(`/api/admin/topics/${topicId}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next }),
      });
      const body = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) {
        setError(body?.error ?? "No se ha podido cambiar el estado.");
        return;
      }
      setConfirming(null);
      router.refresh();
    } catch {
      setError("No se ha podido cambiar el estado.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="min-w-44">
      {status === "draft" ? (
        <Button type="button" disabled={!canActivate || pending} onClick={() => setConfirming("active")}>
          Activar
        </Button>
      ) : null}
      {status === "active" ? (
        <Button type="button" variant="outline" disabled={pending} onClick={() => setConfirming("closed")}>
          Cerrar
        </Button>
      ) : null}
      {status === "closed" ? <p className="text-sm text-muted-foreground">Solo lectura</p> : null}
      {status === "draft" && !memoryReady ? (
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">Falta la memoria del artículo 133.1.</p>
      ) : null}
      {status === "draft" && approvedStatements < MIN_APPROVED_STATEMENTS ? (
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
          Faltan afirmaciones base ({approvedStatements}/{MIN_APPROVED_STATEMENTS}).
        </p>
      ) : null}
      {confirming ? (
        <div className="mt-2 rounded-2xl bg-[#FFF3E8] px-3 py-3" role="alertdialog" aria-label="Confirmar cambio de estado">
          <p className="text-xs leading-relaxed">
            {confirming === "active"
              ? "La consulta pasará a activa y dejará de ser borrador. Ese paso no se revierte."
              : "El cierre bloquea votos y propuestas nuevas. No se puede reabrir."}
          </p>
          <div className="mt-2 flex gap-2">
            <Button type="button" variant="outline" disabled={pending} onClick={() => setConfirming(null)}>
              Cancelar
            </Button>
            <Button type="button" disabled={pending} onClick={() => commit(confirming)}>
              {pending ? "Guardando…" : "Confirmar"}
            </Button>
          </div>
        </div>
      ) : null}
      {error ? (
        <p className="mt-1 text-xs text-destructive" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
