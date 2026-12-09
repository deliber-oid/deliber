import type { ButtonHTMLAttributes, ReactNode } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

type Tone = "dark" | "light" | "line" | "accent";

const tones: Record<Tone, string> = {
  dark: "bg-[#171717] text-white hover:bg-[#2a2a2a] [&_.pill-orb]:bg-white [&_.pill-orb]:text-[#171717]",
  light: "bg-white text-[#171717] ring-1 ring-black/10 hover:bg-[#f6f6f6] [&_.pill-orb]:bg-highlight [&_.pill-orb]:text-[#171717]",
  line: "bg-transparent text-[#171717] ring-1 ring-[#171717] hover:bg-white [&_.pill-orb]:bg-[#171717] [&_.pill-orb]:text-white",
  accent: "bg-[#171717] text-white hover:bg-[#2c2c2c] [&_.pill-orb]:bg-highlight [&_.pill-orb]:text-[#171717]",
};

const pillBase =
  "inline-flex min-h-11 items-center gap-2.5 rounded-full py-1 pr-1 pl-4 text-[0.95rem] font-medium no-underline transition-colors";

function Orb() {
  return (
    <span className="pill-orb grid size-8 shrink-0 place-items-center rounded-full" aria-hidden="true">
      <svg width="14" height="14" viewBox="0 0 14 14">
        <path
          d="M3 7h8M7.2 3.4 10.8 7 7.2 10.6"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

export function PillLink({
  href,
  children,
  tone = "accent",
  className,
  onClick,
}: {
  href: string;
  children: ReactNode;
  tone?: Tone;
  className?: string;
  onClick?: () => void;
}) {
  return (
    <Link href={href} onClick={onClick} className={cn(pillBase, tones[tone], className)}>
      {children}
      <Orb />
    </Link>
  );
}

export function PillButton({
  children,
  tone = "accent",
  className,
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { tone?: Tone }) {
  return (
    <button type={type} className={cn(pillBase, "cursor-pointer", tones[tone], className)} {...props}>
      {children}
      <Orb />
    </button>
  );
}
