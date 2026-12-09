"use client";

import { useEffect, useState } from "react";
import { rejectionReasonLabel } from "@/lib/rejection-reasons";
import type { RejectionReason } from "@/types/domain";

type OwnProposal = {
  id: string;
  content: string;
  status: "approved" | "pending_moderation" | "rejected";
  rejectionReason: RejectionReason | null;
  pendingReason: RejectionReason | null;
};

function label(proposal: OwnProposal): string {
  if (proposal.status === "approved") return "Aprobada. Ya está en la rueda de votación.";
  if (proposal.status === "rejected" && proposal.rejectionReason) {
    return `Descartada: ${rejectionReasonLabel(proposal.rejectionReason)}.`;
  }
  if (proposal.pendingReason) return "El descarte está pendiente de que lo confirme otra persona.";
  return "En la bandeja de revisión técnica municipal.";
}

export function OwnProposals({ topicId }: { topicId: string }) {
  const [proposals, setProposals] = useState<OwnProposal[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const response = await fetch(`/api/topic/${topicId}/my-proposals`, { cache: "no-store" });
      const body = (await response.json().catch(() => null)) as { proposals?: OwnProposal[] } | null;
      if (!cancelled && response.ok && body?.proposals) setProposals(body.proposals);
    }
    void load();
    const timer = window.setInterval(() => void load(), 20000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [topicId]);

  if (!proposals || proposals.length === 0) return null;

  return (
    <section className="tile space-y-3 px-5 py-5" aria-labelledby="own-proposals">
      <h2 id="own-proposals" className="text-sm font-semibold">
        Tus aportaciones
      </h2>
      <ul className="space-y-3">
        {proposals.map((proposal) => (
          <li key={proposal.id}>
            <p className="text-sm leading-relaxed">{proposal.content}</p>
            <p className="mt-1 text-xs text-muted-foreground">{label(proposal)}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
