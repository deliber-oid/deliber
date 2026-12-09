import { faq } from "@/config/web-content";
import { JsonLd } from "@/components/web/library/json-ld";
import { GUTTER, H2, Index, Label } from "@/components/web/ui";
import type { Lang } from "@/i18n/locales";
import { cn } from "@/lib/utils";

const TEXT = {
  es: { label: "Preguntas frecuentes", title: "Preguntas que nos hacen a menudo" },
  en: { label: "Frequently asked questions", title: "Questions we are often asked" },
};

export function WebFaq({ lang = "es" }: { lang?: Lang }) {
  const t = TEXT[lang];
  const items = faq[lang];
  return (
    <section id="faq" className={cn("scroll-mt-20 border-b border-rule py-[clamp(2.5rem,8vh,5rem)]", GUTTER)}>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: items.map((item) => ({
            "@type": "Question",
            name: item.q,
            acceptedAnswer: { "@type": "Answer", text: item.a },
          })),
        }}
      />
      <Label className="text-graphite">{t.label}</Label>
      <h2 className={cn(H2, "mt-5 max-w-[22ch]")}>{t.title}</h2>
      <div className="mt-10 border-b-[1.5px] border-rule">
        {items.map((item, index) => (
          <details key={item.q} className="group border-t-[1.5px] border-rule [&_summary::-webkit-details-marker]:hidden">
            <summary className="grid cursor-pointer list-none grid-cols-[1.75rem_minmax(0,1fr)_auto] items-center gap-3 py-5 sm:grid-cols-[3rem_minmax(0,1fr)_auto] sm:gap-4">
              <Index n={index + 1} />
              <h3 className="text-[clamp(1.15rem,1.6vw,1.5rem)] leading-tight font-medium tracking-[-0.015em]">{item.q}</h3>
              <span className="relative grid size-9 place-items-center border border-rule transition-colors group-open:bg-ink group-open:text-paper">
                <span className="absolute h-px w-3.5 bg-current" />
                <span className="absolute h-3.5 w-px bg-current transition-transform group-open:scale-y-0" />
              </span>
            </summary>
            <p className="max-w-[68ch] pb-7 text-base leading-relaxed text-graphite sm:pl-[4rem]">{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
