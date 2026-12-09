"use client";

import { ArrowRight, ThumbsDown, ThumbsUp } from "lucide-react";
import type { VoteValue } from "@/types/domain";
import { cn } from "@/lib/utils";

type VoteActionsProps = {
  disabled?: boolean;
  pending: VoteValue | null;
  onVote: (value: VoteValue) => void;
};

const actions: Array<{
  value: VoteValue;
  label: string;
  icon: typeof ThumbsUp;
  className: string;
}> = [
  {
    value: 1,
    label: "De acuerdo",
    icon: ThumbsUp,
    className: "bg-agree text-agree-foreground shadow-sm hover:bg-agree/90",
  },
  {
    value: 0,
    label: "Paso / Dudoso",
    icon: ArrowRight,
    className: "bg-pass text-pass-foreground hover:bg-muted",
  },
  {
    value: -1,
    label: "En desacuerdo",
    icon: ThumbsDown,
    className: "bg-disagree text-disagree-foreground shadow-sm hover:bg-disagree/90",
  },
];

export function VoteActions({ disabled = false, pending, onVote }: VoteActionsProps) {
  return (
    <div className="grid gap-2" role="group" aria-label="Votar esta afirmación">
      {actions.map((action) => {
        const Icon = action.icon;
        const selected = pending === action.value;
        return (
          <button
            key={action.value}
            type="button"
            disabled={disabled || pending !== null}
            aria-pressed={selected}
            onClick={() => onVote(action.value)}
            className={cn(
              "flex min-h-12 items-center justify-center gap-2.5 rounded-full px-4 text-sm font-medium tracking-[-0.02em] transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:opacity-60",
              action.className,
              selected && "scale-[0.98]"
            )}
          >
            <Icon className="size-4" aria-hidden="true" />
            {action.label}
          </button>
        );
      })}
    </div>
  );
}
