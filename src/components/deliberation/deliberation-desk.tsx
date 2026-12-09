"use client";

import { useEffect, useRef, useState } from "react";
import type { ApiErrorResponse, NextStatementResponse } from "@/types/api";
import type { TopicStatus, VoteValue } from "@/types/domain";
import { DocumentReader } from "@/components/documents/document-reader";
import { CompletionPanel } from "@/components/deliberation/completion-panel";
import { MeasureAnalysis } from "@/components/deliberation/measure-analysis";
import { OwnProposals } from "@/components/deliberation/own-proposals";
import { ProposeStatementForm } from "@/components/deliberation/propose-statement-form";
import { ProgressMeter } from "@/components/deliberation/progress-meter";
import { StatementCard, StatementCardSkeleton } from "@/components/deliberation/statement-card";
import { VoteActions } from "@/components/deliberation/vote-actions";
import { VoteRevision } from "@/components/deliberation/vote-revision";
import type { PublicDocument } from "@/lib/prior-briefing";

type DeliberationDeskProps = {
  topicId: string;
  title: string;
  status: TopicStatus;
  documents?: PublicDocument[];
  onShowBriefing?: () => void;
};

async function readError(response: Response): Promise<string> {
  try {
    const body = (await response.json()) as ApiErrorResponse;
    return body.error || "No se ha podido completar la operación.";
  } catch {
    return "No se ha podido completar la operación.";
  }
}

export function DeliberationDesk({ topicId, title, status, documents = [], onShowBriefing }: DeliberationDeskProps) {
  const [data, setData] = useState<NextStatementResponse | null>(null);
  const [loading, setLoading] = useState(status === "active");
  const [banner, setBanner] = useState<string | null>(null);
  const [pending, setPending] = useState<VoteValue | null>(null);
  const lock = useRef(false);

  useEffect(() => {
    if (status !== "active") return;
    let cancelled = false;

    async function load() {
      try {
        const response = await fetch(`/api/topic/${topicId}/next-statement`, { cache: "no-store" });
        if (!response.ok) throw new Error(await readError(response));
        const payload = (await response.json()) as NextStatementResponse;
        if (!cancelled) setData(payload);
      } catch (cause) {
        if (!cancelled) {
          setBanner(cause instanceof Error ? cause.message : "No se ha podido abrir la consulta.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [status, topicId]);

  async function vote(value: VoteValue) {
    if (!data?.statement || lock.current) return;
    const statementId = data.statement.id;
    const previous = data;
    lock.current = true;
    setBanner(null);
    setPending(value);

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 180;

    try {
      const [voteResponse] = await Promise.all([
        fetch("/api/vote", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ statement_id: statementId, vote_value: value }),
        }),
        new Promise((resolve) => setTimeout(resolve, motion)),
      ]);
      if (!voteResponse.ok) throw new Error(await readError(voteResponse));

      const nextResponse = await fetch(`/api/topic/${topicId}/next-statement`, { cache: "no-store" });
      if (!nextResponse.ok) throw new Error(await readError(nextResponse));
      setData((await nextResponse.json()) as NextStatementResponse);
    } catch (cause) {
      setData(previous);
      setBanner(cause instanceof Error ? cause.message : "No se ha podido registrar el voto.");
    } finally {
      setPending(null);
      lock.current = false;
    }
  }

  const voted = data ? data.progress.voted + (pending !== null ? 1 : 0) : 0;
  const total = data?.progress.total ?? 0;
  const finished = !loading && status === "active" && data !== null && data.statement === null;
  const showBallot = status === "active" && Boolean(data?.statement);

  useEffect(() => {
    if (!finished) return;
    const timer = window.setInterval(async () => {
      try {
        const response = await fetch(`/api/topic/${topicId}/next-statement`, { cache: "no-store" });
        if (!response.ok) return;
        const payload = (await response.json()) as NextStatementResponse;
        if (payload.statement) setData(payload);
      } catch {
        /* La mesa sigue en el retorno hasta que haya una frase nueva. */
      }
    }, 15000);
    return () => window.clearInterval(timer);
  }, [finished, topicId]);

  return (
    <div className={showBallot ? "pb-64 lg:pb-0" : ""} aria-label={title}>
      <header>
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs font-medium text-muted-foreground">
            {finished ? "Retorno cívico" : "Mesa de votación"}
          </p>
          {onShowBriefing ? (
            <button
              type="button"
              onClick={onShowBriefing}
              className="shrink-0 text-sm font-medium text-highlight-ink underline-offset-2 hover:underline"
            >
              Ficha previa
            </button>
          ) : null}
        </div>
        {status === "active" && data ? (
          <div className="mt-4">
            <ProgressMeter voted={Math.min(voted, total)} total={total} />
          </div>
        ) : null}
      </header>

      {status === "closed" ? (
        <p className="tile mt-6 px-5 py-5 text-sm leading-relaxed">
          Esta consulta está cerrada y ya no admite votos ni perspectivas nuevas.
        </p>
      ) : null}

      {banner ? (
        <p className="mt-4 text-sm text-destructive" role="alert">
          {banner}
        </p>
      ) : null}

      <div className="mt-3 grid items-start gap-3 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div>
          {loading ? <StatementCardSkeleton /> : null}
          {showBallot && data?.statement ? (
            <>
              <StatementCard
                key={data.statement.id}
                content={data.statement.content}
                context={data.statement.context}
                disabled={pending !== null}
                exit={pending}
                onSwipe={vote}
              />
              <MeasureAnalysis
                pointsFor={data.statement.points_for}
                pointsAgainst={data.statement.points_against}
              />
            </>
          ) : null}
          {!loading && status === "active" && data && !data.statement ? (
            <CompletionPanel topicId={topicId} total={total} />
          ) : null}
        </div>
        {showBallot ? (
          <aside className="hidden lg:block">
            <div className="tile sticky top-0 p-3">
              <p className="mb-2 px-1 text-sm font-medium text-muted-foreground">Voto</p>
              <VoteActions disabled={loading} pending={pending} onVote={vote} />
            </div>
          </aside>
        ) : null}
      </div>

      {showBallot && documents.length > 0 ? (
        <details className="tile mt-4 px-5 py-4">
          <summary className="cursor-pointer text-sm font-semibold">Leer los documentos de la consulta</summary>
          <div className="mt-4">
            <DocumentReader documents={documents} />
          </div>
        </details>
      ) : null}

      {showBallot ? (
        <div className="mt-4 grid items-start gap-3 lg:grid-cols-2">
          <details className="tile px-5 py-4">
            <summary className="cursor-pointer text-sm font-semibold">Aportar una perspectiva sin terminar la rueda</summary>
            <div className="mt-4">
              <ProposeStatementForm topicId={topicId} />
            </div>
          </details>
          <OwnProposals topicId={topicId} />
        </div>
      ) : null}

      {status === "active" && !loading ? (
        <div className="mt-4">
          <VoteRevision topicId={topicId} refreshKey={data?.progress.voted ?? 0} />
        </div>
      ) : null}

      {showBallot ? (
        <div className="fixed inset-x-3 bottom-3 z-10 rounded-[1.35rem] bg-card/95 px-3 pt-3 shadow-[0_10px_28px_rgb(15_23_42/0.08)] backdrop-blur-md pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden">
          <VoteActions disabled={loading} pending={pending} onVote={vote} />
        </div>
      ) : null}
    </div>
  );
}
