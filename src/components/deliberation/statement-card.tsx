"use client";

import { useRef, useState, type PointerEvent } from "react";
import type { VoteValue } from "@/types/domain";
import { cn } from "@/lib/utils";

type StatementCardProps = {
  content: string;
  context?: string;
  disabled?: boolean;
  exit: VoteValue | null;
  onSwipe: (value: VoteValue) => void;
};

export function StatementCard({ content, context = "", disabled = false, exit, onSwipe }: StatementCardProps) {
  const origin = useRef({ x: 0, y: 0, active: false });
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  function resetDrag() {
    origin.current.active = false;
    setOffset({ x: 0, y: 0 });
  }

  function onPointerDown(event: PointerEvent<HTMLElement>) {
    if (disabled || exit !== null) return;
    origin.current = { x: event.clientX, y: event.clientY, active: true };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function onPointerMove(event: PointerEvent<HTMLElement>) {
    if (!origin.current.active) return;
    setOffset({
      x: event.clientX - origin.current.x,
      y: event.clientY - origin.current.y,
    });
  }

  function onPointerUp(event: PointerEvent<HTMLElement>) {
    if (!origin.current.active) return;
    const dx = event.clientX - origin.current.x;
    const dy = event.clientY - origin.current.y;
    resetDrag();
    const absX = Math.abs(dx);
    const absY = Math.abs(dy);
    if (absY > 88 && absY > absX && dy < 0) onSwipe(0);
    else if (dx > 88) onSwipe(1);
    else if (dx < -88) onSwipe(-1);
  }

  const dragging = offset.x !== 0 || offset.y !== 0;
  const tint =
    offset.x > 28 ? "bg-highlight/10" : offset.x < -28 ? "bg-red-50" : offset.y < -28 ? "bg-muted" : "bg-card";

  return (
    <article
      aria-live="polite"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={resetDrag}
      aria-describedby="statement-context"
      className={cn(
        "flex min-h-64 touch-none cursor-grab select-none items-center rounded-[1.35rem] px-6 py-8 shadow-[0_10px_28px_rgb(15_23_42/0.06)] transition-all duration-200 ease-out active:cursor-grabbing motion-reduce:transition-none",
        tint,
        exit === 1 && "translate-x-[110%] rotate-6 opacity-0",
        exit === -1 && "-translate-x-[110%] -rotate-6 opacity-0",
        exit === 0 && "-translate-y-10 opacity-0"
      )}
      style={
        exit === null && dragging
          ? { transform: `translate(${offset.x}px, ${offset.y}px) rotate(${offset.x / 22}deg)` }
          : undefined
      }
    >
      <p className="sr-only" id="statement-context">
        {context
          ? `${context} Desliza a la derecha si estás de acuerdo, a la izquierda si no, o hacia arriba para pasar. También puedes usar los botones De acuerdo, Paso y En desacuerdo.`
          : "Desliza a la derecha si estás de acuerdo, a la izquierda si no, o hacia arriba para pasar. También puedes usar los botones De acuerdo, Paso y En desacuerdo."}
      </p>
      <div>
        <p className="text-[clamp(1.35rem,2vw,1.85rem)] font-medium leading-snug tracking-[-0.035em] text-balance text-foreground">
          {content}
        </p>
        {context ? <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{context}</p> : null}
      </div>
    </article>
  );
}

export function StatementCardSkeleton() {
  return (
    <div className="min-h-64 animate-pulse rounded-[1.35rem] bg-[#F4EBF8]" aria-hidden="true" />
  );
}
