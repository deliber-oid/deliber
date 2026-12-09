import type { ReactNode } from "react";
import { CONTACT_EMAIL } from "@/config/web-content";
import { PRODUCT_NAME } from "@/config/product";
import { GUTTER, Label } from "@/components/web/ui";
import type { Lang } from "@/i18n/locales";
import { cn } from "@/lib/utils";

const TEXT = {
  es: { updated: "Última actualización", questions: "¿Preguntas? Escríbenos a" },
  en: { updated: "Last updated", questions: "Questions? Write to us at" },
};

const prose = [
  "max-w-[68ch] text-[0.95rem] leading-relaxed text-graphite",
  "[&_a]:text-ink [&_a]:underline [&_a]:underline-offset-4",
  "[&_h2]:mb-4 [&_h2]:text-[1.35rem] [&_h2]:leading-tight [&_h2]:font-normal [&_h2]:tracking-[-0.01em] [&_h2]:text-ink [&_h2]:uppercase",
  "[&_p+p]:mt-3 [&_section]:border-b [&_section]:border-rule [&_section]:py-8 [&_section:first-child]:pt-0",
  "[&_strong]:font-medium [&_strong]:text-ink [&_ul]:list-[square] [&_ul]:space-y-2 [&_ul]:pl-5",
].join(" ");

export function LegalLayout({ title, updated, lang = "es", children }: { title: string; updated: string; lang?: Lang; children: ReactNode }) {
  const t = TEXT[lang];
  return (
    <div className="grid grid-cols-1 border-b border-rule lg:grid-cols-[minmax(0,0.42fr)_minmax(0,1fr)]">
      <div className={cn("border-b border-rule py-10 lg:border-r lg:border-b-0", GUTTER)}>
        <div className="lg:sticky lg:top-10">
          <Label className="text-graphite">Legal</Label>
          <h1 className="mt-5 max-w-[12ch] text-[clamp(2.2rem,min(3.8vw,7vh),4rem)] leading-[0.92] tracking-[-0.025em] uppercase">
            {title}
          </h1>
          <p className="mt-6 font-label text-[11px] tracking-[0.04em] text-graphite">
            {t.updated}: {updated}
          </p>
        </div>
      </div>
      <div className={cn("py-10", GUTTER)}>
        <div className={prose}>{children}</div>
        <p className="mt-10 text-xs text-graphite">
          {t.questions}{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} className="text-ink underline underline-offset-4">
            {CONTACT_EMAIL}
          </a>{" "}
          — {PRODUCT_NAME}.
        </p>
      </div>
    </div>
  );
}
