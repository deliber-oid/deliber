"use client";

import { useEffect, useState } from "react";
import type { VoteValue } from "@/types/domain";

type OwnVote = {
  id: string;
  content: string;
  voteValue: VoteValue;
};

const SENSES: { value: VoteValue; label: string }[] = [
  { value: 1, label: "De acuerdo" },
  { value: 0, label: "Paso" },
  { value: -1, label: "En desacuerdo" },
];

function senseLabel(value: VoteValue): string {
  return SENSES.find((sense) => sense.value === value)?.label ?? "Sin respuesta";
}

export function VoteRevision({ topicId, refreshKey }: { topicId: string; refreshKey: number }) {
  const [votes, setVotes] = useState<OwnVote[]>([]);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const response = await fetch(`/api/topic/${topicId}/my-votes`, { cache: "no-store" });
      const body = (await response.json().catch(() => null)) as { votes?: OwnVote[] } | null;
      if (!cancelled && response.ok && body?.votes) setVotes(body.votes);
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [topicId, refreshKey]);

  async function change(statementId: string, voteValue: VoteValue) {
    setPendingId(statementId);
    setError(null);
    try {
      const response = await fetch("/api/vote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ statement_id: statementId, vote_value: voteValue }),
      });
      const body = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) {
        setError(body?.error ?? "No se ha podido cambiar la respuesta.");
        return;
      }
      setVotes((current) =>
        current.map((vote) => (vote.id === statementId ? { ...vote, voteValue } : vote)),
      );
    } catch {
      setError("No se ha podido cambiar la respuesta.");
    } finally {
      setPendingId(null);
    }
  }

  if (votes.length === 0) return null;

  return (
    <section className="tile space-y-3 px-5 py-5" aria-labelledby="vote-revision">
      <h2 id="vote-revision" className="text-sm font-semibold">
        Tu respuesta
      </h2>
      <p className="text-sm leading-relaxed text-muted-foreground">
        Cuentas como una sola persona. Cada afirmación tiene una respuesta y puedes cambiarla hasta el cierre.
      </p>
      <ul className="space-y-4">
        {votes.map((vote) => (
          <li key={vote.id}>
            <p className="text-sm leading-relaxed">{vote.content}</p>
            <p className="mt-1 text-xs text-muted-foreground">Ahora: {senseLabel(vote.voteValue)}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {SENSES.map((sense) => (
                <button
                  key={sense.value}
                  type="button"
                  disabled={pendingId === vote.id || vote.voteValue === sense.value}
                  onClick={() => void change(vote.id, sense.value)}
                  className="rounded-full border px-3 py-1 text-xs font-medium disabled:opacity-50"
                >
                  {sense.label}
                </button>
              ))}
            </div>
          </li>
        ))}
      </ul>
      {error ? (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}
    </section>
  );
}
