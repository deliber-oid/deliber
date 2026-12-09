import { cn } from "@/lib/utils";

export function sidebarFade(collapsed: boolean, className?: string) {
  return cn(
    "motion-reduce:!transition-none",
    collapsed
      ? "pointer-events-none opacity-0 ![transition:opacity_150ms_ease-out]"
      : "opacity-100 ![transition:opacity_200ms_ease-out_350ms]",
    className,
  );
}

export function sidebarReveal(collapsed: boolean, openClass: string) {
  return cn(
    "motion-reduce:!transition-none",
    collapsed
      ? "pointer-events-none max-h-0 py-0 opacity-0 ![transition:opacity_150ms_ease-out,max-height_150ms_ease-out,padding_150ms_ease-out]"
      : cn(
          "opacity-100",
          openClass,
          "![transition:opacity_200ms_ease-out_350ms,max-height_200ms_ease-out_350ms,padding_200ms_ease-out_350ms]",
        ),
  );
}
