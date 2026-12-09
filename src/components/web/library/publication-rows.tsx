import Link from "next/link";
import { lineLabel } from "@/config/research-lines";
import type { Article } from "@/config/library";
import { articlePath, type Lang } from "@/i18n/locales";
import { cn } from "@/lib/utils";

/**
 * Índice de textos en filas grandes: fecha, título, tema en superíndice y miniatura.
 * Al pasar el cursor la fila se levanta sobre sus vecinas y la foto recupera el color.
 */
/** Lo que necesita una fila: el resto del artículo no viaja al navegador. */
export type PublicationRowItem = Pick<Article, "slug" | "title" | "date" | "line" | "cover">;

export function PublicationRows({ items, lang = "es", className }: { items: PublicationRowItem[]; lang?: Lang; className?: string }) {
  return (
    <ul className={cn("border-b-[1.5px] border-rule", className)}>
      {items.map((item) => (
        <li key={item.slug}>
          <Link
            href={articlePath(lang, item.slug)}
            className={cn(
              "group relative grid grid-cols-[auto_minmax(0,1fr)] items-start gap-x-3 border-t-[1.5px] border-rule py-3.5",
              "md:grid-cols-[minmax(150px,17%)_minmax(0,1fr)] md:items-center md:gap-x-5 md:py-[min(1vw,1rem)]",
              "origin-center bg-transparent transition-[transform,box-shadow,background-color] duration-[450ms] ease-[cubic-bezier(0.22,1,0.36,1)]",
              "hover:z-10 hover:scale-[1.02] hover:bg-white hover:shadow-[0_26px_60px_-28px_rgb(17_17_17/0.5)]",
              "motion-reduce:hover:scale-100 motion-reduce:hover:shadow-none",
            )}
          >
            <time
              dateTime={item.date}
              className="text-[clamp(18px,4.8vw,24px)] leading-[1.05] font-medium tracking-[-0.03em] whitespace-nowrap tabular-nums md:text-[clamp(24px,3vw,56px)] md:leading-none"
            >
              {shortDate(item.date)}
            </time>
            <span className="flex min-w-0 items-start justify-between gap-2.5 text-[clamp(18px,4.8vw,24px)] leading-[1.05] font-medium tracking-[-0.03em] md:block md:text-[clamp(24px,3vw,56px)] md:leading-none">
              <span className="block min-w-0 md:inline">
                {splitLast(item.title)[0]}
                {/* La última palabra, el tema y la miniatura no se separan: la miniatura nunca queda sola en una línea. */}
                <span className="md:whitespace-nowrap">
                  {splitLast(item.title)[1]}
                  <sup className="mt-1 block text-[11px] leading-tight font-bold tracking-normal md:mt-0 md:inline md:ml-[0.2em] md:align-super md:text-[max(10px,0.26em)]">
                    ({lineLabel(item.line, lang)})
                  </sup>
                  <Thumb src={item.cover.src} className="hidden md:ml-[0.5em] md:inline-block md:h-[0.95em] md:w-[1.8em] md:align-[-0.08em]" />
                </span>
              </span>
              <Thumb src={item.cover.src} className="block h-[52px] w-[84px] shrink-0 md:hidden" />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Fecha corta para el índice: 28.11.26 */
function shortDate(iso: string): string {
  const [y, m, d] = iso.split("-");
  return `${d}.${m}.${y.slice(2)}`;
}

/** Separa la última palabra del título para mantenerla unida a la miniatura. */
function splitLast(title: string): [string, string] {
  const at = title.lastIndexOf(" ");
  return at < 0 ? ["", title] : [title.slice(0, at + 1), title.slice(at + 1)];
}

function Thumb({ src, className }: { src: string; className?: string }) {
  return (
    <span className={cn("relative overflow-hidden bg-graphite/15", className)} aria-hidden="true">
      <img
        src={src}
        alt=""
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover grayscale transition-[filter] duration-500 group-hover:grayscale-0"
      />
    </span>
  );
}
