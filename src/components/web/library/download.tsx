import { cn } from "@/lib/utils";
import { arrowButtonClass } from "@/components/web/ui";

export function DownloadIcon({ className }: { className?: string }) {
  return (
    <svg width="12" height="14" viewBox="0 0 12 14" aria-hidden="true" className={cn("shrink-0", className)}>
      <path d="M6 0v10M2 6l4 4 4-4M0 13h12" fill="none" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  );
}

/** Botón de descarga del PDF: enlace directo al archivo, con su peso a la vista. */
export function PdfButton({
  href,
  size,
  tone = "ink",
  className,
  children = "Descargar PDF",
}: {
  href: string;
  size?: string;
  tone?: "ink" | "line" | "paper";
  className?: string;
  children?: string;
}) {
  return (
    <a href={href} download className={arrowButtonClass(tone, className)}>
      {children}
      {size ? <span className="opacity-60">{size}</span> : null}
      <DownloadIcon className="transition-transform duration-200 group-hover:translate-y-0.5" />
    </a>
  );
}
