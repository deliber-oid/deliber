/**
 * Sistema de figuras de Deliber.
 * Cada figura nace de la deliberación: la asamblea (hemiciclo), el terreno común
 * (consenso), el voto (+ × −), la muestra de voces y el diálogo entre dos partes.
 */
import type React from "react";
import { cn } from "@/lib/utils";

const FILL = {
  rose: "var(--color-rose)",
  ochre: "var(--color-ochre)",
  leaf: "var(--color-leaf)",
  vermilion: "var(--color-vermilion)",
  ink: "var(--color-rule)",
} as const;

/* ——— Hemiciclo: escaños en filas semicirculares, coloreados por grupos ——— */

const SEGMENTS: [keyof typeof FILL, number][] = [
  ["rose", 0.2],
  ["ochre", 0.17],
  ["leaf", 0.27],
  ["vermilion", 0.16],
  ["ink", 0.2],
];

function hemicycleSeats() {
  const seats: { x: number; y: number; angle: number }[] = [];
  const rows = [40, 52, 64, 76, 88];
  for (const radius of rows) {
    const count = Math.floor((Math.PI * radius) / 11.5);
    for (let index = 0; index <= count; index += 1) {
      const angle = Math.PI - (index / count) * Math.PI;
      seats.push({
        x: 100 + radius * Math.cos(angle),
        y: 96 - radius * Math.sin(angle),
        angle,
      });
    }
  }
  seats.sort((a, b) => b.angle - a.angle);
  const total = seats.length;
  let cursor = 0;
  return seats.map((seat, index) => {
    let acc = 0;
    let color: keyof typeof FILL = "ink";
    for (const [name, share] of SEGMENTS) {
      acc += share;
      if (index < Math.round(acc * total)) {
        color = name;
        break;
      }
    }
    cursor += 1;
    return { ...seat, color, order: cursor };
  });
}

const SEATS = hemicycleSeats();

export function Hemicycle({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 100" aria-hidden="true" className={className}>
      {SEATS.map((seat) => (
        <circle
          key={`${seat.x.toFixed(2)}-${seat.y.toFixed(2)}`}
          cx={seat.x}
          cy={seat.y}
          r={4.3}
          fill={FILL[seat.color]}
          className="seat-in"
          style={{ animationDelay: `${(seat.order * 0.012).toFixed(3)}s` }}
        />
      ))}
    </svg>
  );
}

/* ——— Consenso: tres círculos que se solapan; el solape es el terreno común ——— */

export function Consensus({ className }: { className?: string }) {
  const circle = "mix-blend-multiply transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]";
  return (
    <svg viewBox="0 0 200 190" aria-hidden="true" className={cn("overflow-visible", className)}>
      <circle cx="100" cy="66" r="62" fill={FILL.rose} className={cn(circle, "group-hover:translate-y-[12px]")} />
      <circle cx="66" cy="124" r="62" fill={FILL.leaf} className={cn(circle, "group-hover:translate-x-[10px] group-hover:-translate-y-[6px]")} />
      <circle cx="134" cy="124" r="62" fill={FILL.ochre} className={cn(circle, "group-hover:-translate-x-[10px] group-hover:-translate-y-[6px]")} />
    </svg>
  );
}

/* ——— Ronda: tres voces entrelazadas, en línea; el símbolo que gira junto al titular ——— */

export function Ronda({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={className} style={style} fill="none" stroke="currentColor" strokeWidth="1.7">
      <circle cx="32" cy="21" r="17" />
      <circle cx="22.5" cy="37.5" r="17" />
      <circle cx="41.5" cy="37.5" r="17" />
      <circle cx="32" cy="32" r="2.6" fill="currentColor" stroke="none" />
    </svg>
  );
}

/* ——— Votos: de acuerdo (+), en desacuerdo (×), paso (−) ——— */

type Mark = "agree" | "disagree" | "pass";

const MARKS: { mark: Mark; tone: keyof typeof FILL }[] = [
  { mark: "agree", tone: "ink" },
  { mark: "pass", tone: "ink" },
  { mark: "disagree", tone: "vermilion" },
  { mark: "agree", tone: "ink" },
  { mark: "disagree", tone: "ink" },
  { mark: "agree", tone: "leaf" },
  { mark: "agree", tone: "ink" },
  { mark: "pass", tone: "ink" },
  { mark: "agree", tone: "ink" },
  { mark: "disagree", tone: "ink" },
  { mark: "pass", tone: "ochre" },
  { mark: "agree", tone: "ink" },
];

function markPath(mark: Mark) {
  if (mark === "pass") return "M-26 0H26";
  return "M0 -26V26M-26 0H26";
}

export function Votes({ className, cols = 4 }: { className?: string; cols?: 3 | 4 }) {
  const items = cols === 4 ? MARKS : MARKS.slice(0, 9);
  const rows = Math.ceil(items.length / cols);
  const cell = 80;
  return (
    <svg viewBox={`0 0 ${cols * cell} ${rows * cell}`} aria-hidden="true" className={className}>
      {items.map((item, index) => {
        const x = (index % cols) * cell + cell / 2;
        const y = Math.floor(index / cols) * cell + cell / 2;
        const base = item.mark === "disagree" ? 45 : 0;
        return (
          <g key={index} transform={`translate(${x} ${y}) rotate(${base})`}>
            <path
              d={markPath(item.mark)}
              stroke={FILL[item.tone]}
              strokeWidth={13}
              fill="none"
              style={{ transitionDelay: `${index * 30}ms`, "--i": index } as React.CSSProperties}
              className="vote-mark transition-[rotate] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:[rotate:90deg]"
            />
          </g>
        );
      })}
    </svg>
  );
}

/* ——— Muestra: una matriz de voces, algunas en primer plano ——— */

const SAMPLE_TONES: (keyof typeof FILL)[] = ["rose", "leaf", "vermilion", "ochre", "ink"];

export function Sample({ className }: { className?: string }) {
  const cols = 9;
  const rows = 7;
  return (
    <svg viewBox={`0 0 ${cols * 22} ${rows * 22}`} aria-hidden="true" className={className}>
      {Array.from({ length: cols * rows }, (_, index) => {
        const col = index % cols;
        const row = Math.floor(index / cols);
        const lit = (col * 7 + row * 11) % 9 === 0;
        const tone = SAMPLE_TONES[(col + row) % SAMPLE_TONES.length];
        // Cada punto se enciende por turnos; sin animación quedan encendidos los de siempre.
        const order = (index * 37) % (cols * rows);
        return (
          <circle
            key={index}
            cx={col * 22 + 11}
            cy={row * 22 + 11}
            r={3}
            className="sample-dot"
            style={
              {
                "--tone": FILL[tone],
                animationDelay: `${(-order / (cols * rows)) * 14}s`,
                fill: lit ? FILL[tone] : FILL.ink,
                transform: lit ? "scale(2.667)" : undefined,
              } as React.CSSProperties
            }
          />
        );
      })}
    </svg>
  );
}

/* ——— Diálogo: dos partes enfrentadas que se solapan ——— */

export function Dialogue({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 200" aria-hidden="true" className={className}>
      <path d="M48 20A80 80 0 0 1 48 180Z" fill={FILL.rose} className="mix-blend-multiply" />
      <path d="M152 44A56 56 0 0 0 152 156Z" fill={FILL.vermilion} className="mix-blend-multiply" />
      <circle cx="100" cy="100" r="6" fill={FILL.ink} />
    </svg>
  );
}
