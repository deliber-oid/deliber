"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MIN_APPROVED_STATEMENTS } from "@/lib/topic-lifecycle";
import type { TopicStatus } from "@/types/domain";
import { Button } from "@/components/ui/button";

type LifecycleControlsProps = {
  topicId: string;
  status: TopicStatus;
  approvedStatements: number;
  memoryReady: boolean;
};

const STATE_LABEL: Record<TopicStatus, string> = {
  draft: "Borrador",
  active: "Activa",
  closed: "Cerrada",
};

export function LifecycleControls({
  topicId,
  status,
  approvedStatements,
  memoryReady,
}: LifecycleControlsProps) {
  const router = useRouter();
  const [confirming, setConfirming] = useState<null | "active" | "closed">(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const canPublish = status === "draft" && approvedStatements >= MIN_APPROVED_STATEMENTS && memoryReady;
  const canClose = status === "active";

  const publishHint =
    status === "active"
      ? "El trámite ya está activo."
      : status === "closed"
        ? "Un trámite cerrado no se puede volver a activar."
        : !memoryReady
          ? "Antes de activar hay que redactar los cuatro apartados de la memoria del artículo 133.1."
          : approvedStatements < MIN_APPROVED_STATEMENTS
            ? `Para activar hacen falta al menos ${MIN_APPROVED_STATEMENTS} afirmaciones aprobadas. Ahora hay ${approvedStatements}.`
            : "La consulta pasará a activa y la ciudadanía podrá votar.";

  const closeHint =
    status === "closed"
      ? "El trámite ya está finalizado."
      : status === "draft"
        ? "Activa la consulta antes de cerrar el plazo."
        : "Al cerrar se congelan los votos y las propuestas. Lo hace la persona que tiene abierta la sesión de administración.";

  async function commit(next: "active" | "closed") {
    setPending(true);
    setError(null);
    try {
      const response = await fetch(`/api/admin/topics/${topicId}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next }),
      });
      const body = (await response.json().catch(() => null)) as {
        error?: string;
        status?: string;
        closeRequestedBy?: string | null;
      } | null;
      if (!response.ok) {
        setError(body?.error ?? "No se ha podido cambiar el estado.");
        return;
      }
      setConfirming(null);
      setNotice(null);
      router.refresh();
    } catch {
      setError("No se ha podido cambiar el estado.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="mt-5 border-t border-black/5 pt-5">
      <p className="text-sm font-semibold">Estado del expediente</p>
      <ol className="mt-3 flex flex-wrap gap-2">
        {(["draft", "active", "closed"] as const).map((step) => (
          <li
            key={step}
            className={`rounded-full px-3 py-1 text-xs font-medium ${status === step ? "bg-[#1F6B4A] text-white" : "bg-black/5 text-muted-foreground"}`}
            aria-current={status === step ? "step" : undefined}
          >
            {STATE_LABEL[step]}
          </li>
        ))}
      </ol>
      <div className="mt-4 flex flex-wrap gap-3">
        <div className="min-w-[16rem] flex-1">
          <Button
            type="button"
            disabled={!canPublish || pending}
            onClick={() => {
              setError(null);
              setConfirming("active");
            }}
          >
            Activar
          </Button>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{publishHint}</p>
        </div>
        <div className="min-w-[16rem] flex-1">
          <Button
            type="button"
            variant="outline"
            disabled={!canClose || pending}
            onClick={() => {
              setError(null);
              setConfirming("closed");
            }}
          >
            Cerrar
          </Button>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{closeHint}</p>
        </div>
      </div>

      {confirming === "active" ? (
        <ConfirmPanel
          tone="open"
          title="Vas a pasar el expediente a Activa"
          body="La ciudadanía verá la memoria y podrá votar y enviar propuestas. El expediente dejará de ser borrador y no podrás devolverlo a ese estado."
          confirmLabel="Confirmar activación"
          pending={pending}
          onCancel={() => setConfirming(null)}
          onConfirm={() => commit("active")}
        />
      ) : null}

      {confirming === "closed" ? (
        <ConfirmPanel
          tone="close"
          title="Vas a dar por finalizado el trámite"
          body="Se congelan la votación y las propuestas nuevas. La consulta queda en lectura. El plazo no se puede reabrir."
          confirmLabel="Confirmar cierre"
          pending={pending}
          onCancel={() => setConfirming(null)}
          onConfirm={() => commit("closed")}
        />
      ) : null}

      {notice ? <p className="mt-3 text-sm">{notice}</p> : null}

      {error ? (
        <p className="mt-3 text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function ConfirmPanel({
  tone,
  title,
  body,
  confirmLabel,
  pending,
  blocked = false,
  onCancel,
  onConfirm,
}: {
  tone: "open" | "close";
  title: string;
  body: string;
  confirmLabel: string;
  pending: boolean;
  blocked?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <div
      role="alertdialog"
      aria-labelledby="status-confirm-title"
      className={`mt-4 rounded-[1.35rem] px-4 py-4 ${tone === "close" ? "bg-[#FDECEF]" : "bg-[#FFF3E8]"}`}
    >
      <p id="status-confirm-title" className="text-sm font-semibold">
        {title}
      </p>
      <p className="mt-2 text-sm leading-relaxed">{body}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button type="button" variant="outline" onClick={onCancel} disabled={pending}>
          Cancelar
        </Button>
        <Button type="button" onClick={onConfirm} disabled={pending || blocked}>
          {pending ? "Guardando…" : confirmLabel}
        </Button>
      </div>
    </div>
  );
}
