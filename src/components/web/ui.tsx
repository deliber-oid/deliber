import type { ReactNode } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Consensus, Dialogue, Hemicycle, Sample, Votes } from "@/components/web/figures";

/* ——— Ritmo ——— */

export const GUTTER = "px-[clamp(1.25rem,2.5vw,2.5rem)]";

export const DISPLAY =
  "font-normal uppercase leading-[0.9] tracking-[-0.025em] text-ink text-[clamp(2.6rem,min(6.4vw,11vh),7.5rem)]";

export const H2 = "font-normal uppercase leading-[0.92] tracking-[-0.02em] text-ink text-[clamp(1.9rem,min(3.6vw,6.5vh),3.9rem)]";

export const LEAD = "max-w-[46ch] text-[1.05rem] leading-relaxed text-graphite";

/** Ciclo de acentos geométricos, en el orden de la referencia. */
export const ACCENTS = ["bg-rose", "bg-ochre", "bg-leaf", "bg-vermilion", "bg-ink"] as const;

/* ——— Texto pequeño ——— */

export function Label({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn("font-label text-[11px] leading-none font-normal tracking-[0.14em] uppercase", className)}>
      {children}
    </span>
  );
}

export function Index({ n, className }: { n: number; className?: string }) {
  return <Label className={cn("text-graphite", className)}>{String(n).padStart(2, "0")}</Label>;
}

/* ——— Enlaces ——— */

type Tone = "ink" | "line" | "paper";

const tones: Record<Tone, string> = {
  ink: "border-rule bg-ink text-paper hover:bg-paper hover:text-ink",
  line: "border-rule bg-transparent text-ink hover:bg-ink hover:text-paper",
  paper: "border-paper bg-paper text-ink hover:bg-transparent hover:text-paper",
};

export function Arrow({ className }: { className?: string }) {
  return (
    <svg width="18" height="10" viewBox="0 0 18 10" aria-hidden="true" className={cn("shrink-0", className)}>
      <path d="M0 5h16M12 1l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  );
}

const linkBase =
  "group inline-flex h-11 items-center gap-4 border px-4 font-label text-[11px] tracking-[0.14em] uppercase transition-colors duration-200";

export function ArrowLink({
  href,
  children,
  tone = "ink",
  className,
}: {
  href: string;
  children: ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <Link href={href} className={cn(linkBase, tones[tone], className)}>
      {children}
      <Arrow className="transition-transform duration-200 group-hover:translate-x-1" />
    </Link>
  );
}

export function arrowButtonClass(tone: Tone = "ink", className?: string) {
  return cn(linkBase, "cursor-pointer", tones[tone], className);
}

/* ——— Formas ——— */

export function Globe({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="32" cy="32" r="30" />
      <ellipse cx="32" cy="32" rx="12" ry="30" />
      <ellipse cx="32" cy="32" rx="30" ry="11" />
      <path d="M2 32h60" />
    </svg>
  );
}


export type Motif = "hemicycle" | "consensus" | "votes" | "sample" | "dialogue";

/** Composición decorativa para la columna derecha de cada cabecera. */
export function MotifPanel({ motif, className }: { motif: Motif; className?: string }) {
  return (
    <div className={cn("group relative grid overflow-hidden", className)} aria-hidden="true">
      {motif === "hemicycle" ? <Hemicycle className="w-[82%] self-end justify-self-center" /> : null}
      {motif === "consensus" ? <Consensus className="w-[64%] place-self-center" /> : null}
      {motif === "votes" ? <Votes className="w-[70%] place-self-center" /> : null}
      {motif === "sample" ? <Sample className="w-[72%] place-self-center" /> : null}
      {motif === "dialogue" ? <Dialogue className="w-[62%] place-self-center" /> : null}
    </div>
  );
}

/* ——— Cabecera de página interior ——— */

export function PageHero({
  eyebrow,
  title,
  subtitle,
  motif = "hemicycle",
  titleClassName,
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  /** Para ajustar el titular en una página concreta (p. ej., un tamaño menor si es largo). */
  titleClassName?: string;
  subtitle?: string;
  motif?: Motif;
  children?: ReactNode;
}) {
  return (
    <section className="grid grid-cols-1 border-b border-rule lg:grid-cols-[minmax(0,1fr)_minmax(0,0.62fr)]">
      <div className={cn("flex min-w-0 flex-col py-[clamp(1.5rem,5vh,3.5rem)] max-lg:pt-8 max-lg:pb-10 lg:min-h-[min(72svh,46rem)]", GUTTER)}>
        <Label className="text-graphite">{eyebrow}</Label>
        <h1 className={cn(DISPLAY, "mt-6 max-w-[14ch] text-[clamp(2.4rem,min(5.4vw,10vh),6.4rem)]", titleClassName)}>{title}</h1>
        <div className="mt-auto pt-8 lg:pt-10">
          {subtitle ? <p className={LEAD}>{subtitle}</p> : null}
          {children ? <div className="mt-6 flex flex-wrap gap-3">{children}</div> : null}
        </div>
      </div>
      <MotifPanel motif={motif} className="min-h-[15rem] border-t border-rule sm:min-h-[18rem] lg:border-t-0 lg:border-l" />
    </section>
  );
}

/* ——— Sección con cabecera en retícula ——— */

export function Section({
  eyebrow,
  title,
  lead,
  children,
  id,
  className,
}: {
  eyebrow?: string;
  title: string;
  lead?: string;
  children: ReactNode;
  id?: string;
  className?: string;
}) {
  return (
    <section id={id} className={cn("scroll-mt-20 border-b border-rule", className)}>
      <div className={cn("grid grid-cols-1 gap-6 border-b border-rule py-[clamp(1.5rem,4vh,3rem)] lg:grid-cols-[minmax(0,0.42fr)_minmax(0,1fr)]", GUTTER)}>
        <Label className="pt-2 text-graphite">{eyebrow ?? ""}</Label>
        <div>
          <h2 className={cn(H2, "max-w-[18ch]")}>{title}</h2>
          {lead ? <p className={cn(LEAD, "mt-5")}>{lead}</p> : null}
        </div>
      </div>
      {children}
    </section>
  );
}

/** Rejilla de celdas con filetes compartidos (sin dobles bordes). */
export function CellGrid({ children, cols = 3, className }: { children: ReactNode; cols?: 2 | 3 | 4; className?: string }) {
  const colClass = { 2: "md:grid-cols-2", 3: "md:grid-cols-2 lg:grid-cols-3", 4: "md:grid-cols-2 lg:grid-cols-4" }[cols];
  return (
    <div className={cn("overflow-hidden", className)}>
      <div className={cn("-mr-px -mb-px grid grid-cols-1", colClass)}>{children}</div>
    </div>
  );
}

export const CELL = "border-r border-b border-rule";

export function NumberedCell({ index, title, body }: { index: number; title: string; body: string }) {
  return (
    <article className={cn(CELL, "flex min-h-[17rem] flex-col p-[clamp(1.25rem,2.2vw,2.25rem)]")}>
      <div className="flex items-center justify-between">
        <Index n={index + 1} />
        <span className={cn("size-3", ACCENTS[index % ACCENTS.length], index % 2 === 0 ? "rounded-full" : "")} aria-hidden="true" />
      </div>
      <h3 className="mt-auto pt-10 text-[1.6rem] leading-[1.02] font-normal tracking-[-0.02em] uppercase">{title}</h3>
      <p className="mt-3 max-w-[40ch] text-[0.95rem] leading-relaxed text-graphite">{body}</p>
    </article>
  );
}
