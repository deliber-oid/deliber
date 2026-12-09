"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { linesToPoints, pointsToLines } from "@/lib/argument-points";
import { seedStatementSchema, statementAnalysisSchema } from "@/schemas/admin";
import { STATEMENT_MAX_LENGTH } from "@/schemas/statement";
import { LEGAL_AXIS_OPTIONS, legalAxisLabel, uncoveredLegalAxes } from "@/lib/legal-axis";
import type { LegalAxis, StatementStatus, TopicStatus } from "@/types/domain";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

type SeedRow = {
  id: string;
  content: string;
  context: string;
  status: StatementStatus;
  legalAxis: LegalAxis | null;
  pointsFor: string[];
  pointsAgainst: string[];
  institutional: boolean;
  votes: number;
};

export function SeedStatements({
  topicId,
  topicStatus,
  statements,
}: {
  topicId: string;
  topicStatus: TopicStatus;
  statements: SeedRow[];
}) {
  const router = useRouter();
  const [content, setContent] = useState("");
  const [context, setContext] = useState("");
  const [pointsFor, setPointsFor] = useState("");
  const [pointsAgainst, setPointsAgainst] = useState("");
  const [legalAxis, setLegalAxis] = useState<LegalAxis | "">("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState("");
  const [editContext, setEditContext] = useState("");
  const [editFor, setEditFor] = useState("");
  const [editAgainst, setEditAgainst] = useState("");
  const [editAxis, setEditAxis] = useState<LegalAxis | "">("");
  const [analysisId, setAnalysisId] = useState<string | null>(null);
  const [analysisFor, setAnalysisFor] = useState("");
  const [analysisAgainst, setAnalysisAgainst] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const seeds = statements.filter((statement) => statement.institutional && statement.status === "approved");
  const missing = uncoveredLegalAxes(statements);
  const editable = topicStatus === "draft";

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = seedStatementSchema.safeParse({
      content,
      legalAxis,
      context,
      pointsFor: linesToPoints(pointsFor),
      pointsAgainst: linesToPoints(pointsAgainst),
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Revisa la afirmación y su eje.");
      return;
    }
    setPending(true);
    setError(null);
    try {
      const response = await fetch(`/api/admin/topics/${topicId}/statements`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const body = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) {
        setError(body?.error ?? "No se ha podido guardar la afirmación.");
        return;
      }
      setContent("");
      setContext("");
      setPointsFor("");
      setPointsAgainst("");
      setLegalAxis("");
      router.refresh();
    } catch {
      setError("No se ha podido guardar la afirmación.");
    } finally {
      setPending(false);
    }
  }

  function startEdit(statement: SeedRow) {
    setEditingId(statement.id);
    setEditContent(statement.content);
    setEditContext(statement.context);
    setEditFor(pointsToLines(statement.pointsFor));
    setEditAgainst(pointsToLines(statement.pointsAgainst));
    setEditAxis(statement.legalAxis ?? "");
    setAnalysisId(null);
    setConfirmDeleteId(null);
    setError(null);
  }

  async function saveEdit(statementId: string) {
    const parsed = seedStatementSchema.safeParse({
      content: editContent,
      legalAxis: editAxis,
      context: editContext,
      pointsFor: linesToPoints(editFor),
      pointsAgainst: linesToPoints(editAgainst),
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Revisa la afirmación y su eje.");
      return;
    }
    setPending(true);
    setError(null);
    try {
      const response = await fetch(`/api/admin/topics/${topicId}/statements/${statementId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const body = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) {
        setError(body?.error ?? "No se ha podido guardar la afirmación.");
        return;
      }
      setEditingId(null);
      router.refresh();
    } catch {
      setError("No se ha podido guardar la afirmación.");
    } finally {
      setPending(false);
    }
  }

  function openAnalysis(statement: SeedRow) {
    setAnalysisId(statement.id);
    setAnalysisFor(pointsToLines(statement.pointsFor));
    setAnalysisAgainst(pointsToLines(statement.pointsAgainst));
    setEditingId(null);
    setError(null);
  }

  async function saveAnalysis(statementId: string) {
    const parsed = statementAnalysisSchema.safeParse({
      pointsFor: linesToPoints(analysisFor),
      pointsAgainst: linesToPoints(analysisAgainst),
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Revisa los puntos a favor y en contra.");
      return;
    }
    setPending(true);
    setError(null);
    try {
      const response = await fetch(`/api/admin/topics/${topicId}/statements/${statementId}/analysis`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const body = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) {
        setError(body?.error ?? "No se ha podido guardar el análisis.");
        return;
      }
      setAnalysisId(null);
      router.refresh();
    } catch {
      setError("No se ha podido guardar el análisis.");
    } finally {
      setPending(false);
    }
  }

  async function remove(statementId: string) {
    setPending(true);
    setError(null);
    try {
      const response = await fetch(`/api/admin/topics/${topicId}/statements/${statementId}`, { method: "DELETE" });
      const body = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) {
        setError(body?.error ?? "No se ha podido retirar la afirmación.");
        return;
      }
      router.refresh();
    } catch {
      setError("No se ha podido retirar la afirmación.");
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold tracking-tight">Afirmaciones semilla</h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">
          Redacta cada frase en tono neutro, con un máximo de 140 caracteres, y asígnala a un apartado del artículo 133.1.
          Añade los puntos a favor y en contra: la ciudadanía los ve en la mesa, junto a la medida que va a votar. En
          borrador puedes corregir la frase. Si ya tiene votos, el borrado queda bloqueado. El análisis se puede ajustar
          mientras el trámite siga abierto.
        </p>
      </div>

      <div className={missing.length > 0 ? "tile-accent px-4 py-4" : "tile px-4 py-4"} role="status">
        <p className="text-sm font-medium">
          {missing.length > 0
            ? "Hay ejes del artículo 133.1 sin ninguna afirmación."
            : "Los cuatro ejes del artículo 133.1 tienen al menos una afirmación."}
        </p>
        {missing.length > 0 ? (
          <p className="mt-2 text-sm leading-relaxed">
            Falta cubrir: {missing.map((axis) => axis.label).join("; ")}.
          </p>
        ) : null}
        <ul className="mt-3 flex flex-wrap gap-2">
          {LEGAL_AXIS_OPTIONS.map((option) => {
            const count = statements.filter(
              (statement) => statement.status === "approved" && statement.legalAxis === option.value,
            ).length;
            return (
              <li
                key={option.value}
                className={`rounded-full px-3 py-1 text-xs font-medium ${count === 0 ? "bg-[#FDECEF] text-[#9F1239]" : "bg-[#E7F6EE] text-[#146C36]"}`}
              >
                {option.article} · {count}
              </li>
            );
          })}
        </ul>
      </div>

      {seeds.length === 0 ? (
        <p className="tile px-4 py-4 text-sm text-muted-foreground">Todavía no hay afirmaciones semilla en este expediente.</p>
      ) : (
        <ul className="tile divide-y overflow-hidden">
          {seeds.map((statement) => {
            const editing = editingId === statement.id;
            const deleteLocked = statement.votes > 0;
            return (
              <li key={statement.id} className="grid gap-3 px-4 py-4">
                {editing ? (
                  <div className="space-y-3">
                    <Textarea
                      aria-label={`Texto de: ${statement.content}`}
                      value={editContent}
                      maxLength={STATEMENT_MAX_LENGTH}
                      onChange={(event) => setEditContent(event.target.value.slice(0, STATEMENT_MAX_LENGTH))}
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label className="text-sm font-semibold" htmlFor={`edit-axis-${statement.id}`}>
                        Apartado del artículo 133.1
                      </label>
                      <p className="terminal-numeric text-xs text-muted-foreground">
                        {editContent.length}/{STATEMENT_MAX_LENGTH}
                      </p>
                    </div>
                    <select
                      id={`edit-axis-${statement.id}`}
                      value={editAxis}
                      onChange={(event) => setEditAxis(event.target.value as LegalAxis | "")}
                      className="h-11 w-full rounded-full border bg-[#ececec] px-4 text-sm"
                    >
                      <option value="">Elige un apartado</option>
                      {LEGAL_AXIS_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.article} · {option.label}
                        </option>
                      ))}
                    </select>
                    <label className="text-sm font-semibold" htmlFor={`edit-for-${statement.id}`}>
                      Puntos a favor, uno por línea
                    </label>
                    <Textarea id={`edit-for-${statement.id}`} value={editFor} onChange={(event) => setEditFor(event.target.value)} />
                    <label className="text-sm font-semibold" htmlFor={`edit-against-${statement.id}`}>
                      Puntos en contra, uno por línea
                    </label>
                    <Textarea
                      id={`edit-against-${statement.id}`}
                      value={editAgainst}
                      onChange={(event) => setEditAgainst(event.target.value)}
                    />
                    <div className="flex flex-wrap gap-2">
                      <Button type="button" disabled={pending || editContent.trim().length === 0 || editAxis === ""} onClick={() => saveEdit(statement.id)}>
                        Guardar
                      </Button>
                      <Button type="button" variant="outline" disabled={pending} onClick={() => setEditingId(null)}>
                        Cancelar
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
                    <div>
                      <p className="text-sm leading-relaxed">{statement.content}</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        Aprobada · {statement.content.length}/{STATEMENT_MAX_LENGTH} · {legalAxisLabel(statement.legalAxis)}
                        {statement.votes === 1 ? " · 1 voto" : statement.votes > 1 ? ` · ${statement.votes} votos` : ""}
                      </p>
                      <PointPreview label="A favor" points={statement.pointsFor} />
                      <PointPreview label="En contra" points={statement.pointsAgainst} />
                    </div>
                    {editable ? (
                      <div className="flex flex-wrap items-center gap-2">
                        <Button type="button" variant="outline" disabled={pending} onClick={() => startEdit(statement)}>
                          Editar
                        </Button>
                        {deleteLocked ? (
                          <p className="max-w-48 text-xs leading-relaxed text-muted-foreground">
                            Hay votos registrados. El borrado está bloqueado.
                          </p>
                        ) : confirmDeleteId === statement.id ? (
                          <Button type="button" variant="ghost" disabled={pending} onClick={() => remove(statement.id)}>
                            Confirmar borrado
                          </Button>
                        ) : (
                          <Button type="button" variant="ghost" disabled={pending} onClick={() => setConfirmDeleteId(statement.id)}>
                            Borrar
                          </Button>
                        )}
                      </div>
                    ) : topicStatus !== "closed" ? (
                      <Button type="button" variant="outline" disabled={pending} onClick={() => openAnalysis(statement)}>
                        Editar análisis
                      </Button>
                    ) : null}
                  </div>
                )}
                {analysisId === statement.id ? (
                  <div className="space-y-3">
                    <label className="text-sm font-semibold" htmlFor={`analysis-for-${statement.id}`}>
                      Puntos a favor, uno por línea
                    </label>
                    <Textarea
                      id={`analysis-for-${statement.id}`}
                      value={analysisFor}
                      onChange={(event) => setAnalysisFor(event.target.value)}
                    />
                    <label className="text-sm font-semibold" htmlFor={`analysis-against-${statement.id}`}>
                      Puntos en contra, uno por línea
                    </label>
                    <Textarea
                      id={`analysis-against-${statement.id}`}
                      value={analysisAgainst}
                      onChange={(event) => setAnalysisAgainst(event.target.value)}
                    />
                    <div className="flex flex-wrap gap-2">
                      <Button type="button" disabled={pending} onClick={() => saveAnalysis(statement.id)}>
                        Guardar análisis
                      </Button>
                      <Button type="button" variant="outline" disabled={pending} onClick={() => setAnalysisId(null)}>
                        Cancelar
                      </Button>
                    </div>
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}

      {error ? (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}
      {editable ? null : (
        <p className="text-sm text-muted-foreground">
          {topicStatus === "closed"
            ? "El trámite está cerrado. Las afirmaciones y su análisis ya no se modifican."
            : "El expediente ya no está en borrador. La frase no se edita ni se borra; el análisis a favor y en contra sí."}
        </p>
      )}
      {topicStatus === "closed" ? (
        <p className="text-sm text-muted-foreground">El trámite está cerrado. No se añaden afirmaciones a la rueda.</p>
      ) : (
        <form onSubmit={onSubmit} className="tile space-y-3 px-4 py-4" noValidate>
          <label htmlFor="seed-statement" className="text-sm font-semibold">
            Nueva afirmación semilla
          </label>
          <Textarea
            id="seed-statement"
            value={content}
            maxLength={STATEMENT_MAX_LENGTH}
            placeholder="Frase neutra, sin valorar ni exhortar."
            onChange={(event) => {
              setContent(event.target.value.slice(0, STATEMENT_MAX_LENGTH));
              setError(null);
            }}
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="text-sm font-semibold" htmlFor="seed-axis">
              Eje del artículo 133.1
            </label>
            <p className="terminal-numeric text-xs text-muted-foreground">
              {content.length}/{STATEMENT_MAX_LENGTH}
            </p>
          </div>
          <label htmlFor="seed-context" className="text-sm font-semibold">
            Contexto, si hace falta
          </label>
          <Textarea
            id="seed-context"
            value={context}
            maxLength={200}
            placeholder="De dónde sale la frase o qué aclara. La ciudadanía lo ve debajo del enunciado."
            onChange={(event) => setContext(event.target.value.slice(0, 200))}
          />
          <label htmlFor="seed-for" className="text-sm font-semibold">
            Puntos a favor, uno por línea
          </label>
          <Textarea
            id="seed-for"
            value={pointsFor}
            placeholder="Qué respalda esta medida."
            onChange={(event) => setPointsFor(event.target.value)}
          />
          <label htmlFor="seed-against" className="text-sm font-semibold">
            Puntos en contra, uno por línea
          </label>
          <Textarea
            id="seed-against"
            value={pointsAgainst}
            placeholder="Qué objeción o coste conviene tener a la vista."
            onChange={(event) => setPointsAgainst(event.target.value)}
          />
          <select
            id="seed-axis"
            value={legalAxis}
            onChange={(event) => {
              setLegalAxis(event.target.value as LegalAxis | "");
              setError(null);
            }}
            className="h-11 w-full rounded-full border bg-[#ececec] px-4 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-required="true"
          >
            <option value="">Elige un eje</option>
            {LEGAL_AXIS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.article} · {option.label}
              </option>
            ))}
          </select>
          <Button type="submit" disabled={pending || content.trim().length === 0 || legalAxis === ""}>
            {pending ? "Guardando…" : "Guardar como aprobada"}
          </Button>
        </form>
      )}
    </section>
  );
}

function PointPreview({ label, points }: { label: string; points: string[] }) {
  if (points.length === 0) return null;
  return (
    <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
      <span className="font-medium text-foreground">{label}: </span>
      {points.join(" · ")}
    </p>
  );
}
