"use client";

import { useState, type FormEvent } from "react";
import { proposeStatementSchema, STATEMENT_MAX_LENGTH } from "@/schemas/statement";
import type { ApiErrorResponse, ProposeStatementResponse } from "@/types/api";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

type ProposeStatementFormProps = {
  topicId: string;
  disabled?: boolean;
  disabledReason?: string;
};

export function ProposeStatementForm({
  topicId,
  disabled = false,
  disabledReason = "Esta consulta no admite nuevas perspectivas.",
}: ProposeStatementFormProps) {
  const [content, setContent] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = proposeStatementSchema.safeParse({ topic_id: topicId, content });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Revisa el texto.");
      return;
    }

    setPending(true);
    setError(null);
    try {
      const response = await fetch("/api/statement", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      if (!response.ok) {
        const body = (await response.json()) as ApiErrorResponse;
        throw new Error(body.error || "No se ha podido enviar.");
      }
      (await response.json()) as ProposeStatementResponse;
      setSent(true);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "No se ha podido enviar.");
    } finally {
      setPending(false);
    }
  }

  if (disabled) {
    return (
      <div className="space-y-3" aria-disabled="true">
        <label htmlFor="new-statement-closed" className="text-sm font-semibold text-muted-foreground">
          Añadir una perspectiva no contemplada
        </label>
        <Textarea id="new-statement-closed" defaultValue="" disabled readOnly placeholder="Una frase clara, en menos de 140 caracteres." />
        <p className="text-sm leading-relaxed text-muted-foreground">{disabledReason}</p>
        <Button type="button" className="w-full" size="lg" disabled>
          Enviar a triaje técnico
        </Button>
      </div>
    );
  }

  if (sent) {
    return (
        <p className="tile px-4 py-4 text-sm leading-relaxed" role="status">
        Tu aportación ha entrado en la bandeja de revisión técnica municipal. Queda pendiente de
        triaje, sin eje jurídico, y no se publica ni se vota hasta que el ayuntamiento la revise.
      </p>
    );
  }

  const length = content.length;

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <div className="space-y-2">
        <label htmlFor="new-statement" className="text-sm font-semibold">
          Añadir una perspectiva no contemplada
        </label>
        <Textarea
          id="new-statement"
          name="content"
          value={content}
          maxLength={STATEMENT_MAX_LENGTH}
          placeholder="Una frase clara, en menos de 140 caracteres."
          onChange={(event) => {
            setContent(event.target.value.slice(0, STATEMENT_MAX_LENGTH));
            setError(null);
          }}
        />
        <p className={`terminal-numeric text-right text-xs ${length >= 120 ? "text-foreground" : "text-muted-foreground"}`}>
          {length}/{STATEMENT_MAX_LENGTH}
        </p>
      </div>
      {error ? (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}
      <Button type="submit" className="w-full" size="lg" disabled={pending || content.trim().length === 0}>
        {pending ? "Enviando…" : "Enviar a triaje técnico"}
      </Button>
    </form>
  );
}
