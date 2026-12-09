import type { Report } from "@/config/library";
import { SITE_TITLE } from "@/config/product";
import { Label } from "@/components/web/ui";
import { cn } from "@/lib/utils";

/** Portada simulada del PDF, encima de la foto del informe. El padre debe ser `relative`. */
export function ReportCover({ report, centered = false }: { report: Report; centered?: boolean }) {
  return (
    <div
      className={cn(
        "absolute inset-y-[clamp(1.25rem,3vw,2.5rem)] flex aspect-[3/4] max-w-[calc(100%-2*clamp(1.25rem,3vw,2.5rem))] flex-col bg-paper p-5 shadow-[0_26px_60px_-28px_rgb(0_0_0/0.6)]",
        centered ? "left-1/2 -translate-x-1/2" : "left-[clamp(1.25rem,3vw,2.5rem)]",
      )}
    >
      <div className="flex items-center justify-between">
        <Label className="text-graphite">Informe</Label>
        <Label className="text-graphite">{report.date.slice(0, 4)}</Label>
      </div>
      <p className="mt-auto text-[clamp(1.2rem,1.8vw,1.8rem)] leading-[0.95] tracking-[-0.02em] text-ink uppercase">{report.title}</p>
      <p className="mt-3 text-xs leading-snug text-graphite">{report.subtitle}</p>
      <div className="mt-5 flex items-center gap-2 border-t border-rule pt-3">
        <span className="size-2.5 shrink-0 rounded-full bg-vermilion" aria-hidden="true" />
        <Label className="truncate text-ink">{SITE_TITLE}</Label>
      </div>
    </div>
  );
}
