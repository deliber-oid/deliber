import type React from "react";
import Link from "next/link";
import { Consensus, Ronda, Votes } from "@/components/web/figures";
import { Arrow, GUTTER, Label } from "@/components/web/ui";
import { FitText } from "@/components/web/library/fit-text";
import { path, type Lang } from "@/i18n/locales";
import { cn } from "@/lib/utils";

const TEXT = {
  es: {
    line1: ["Deliber", "Observatorio"],
    line2: ["Innovación", "Democracia"],
    about: { title: "¿Qué hacemos?", body: "Investigamos sobre calidad, participación e innovación democrática." },
    publications: { title: "Publicaciones", body: "Cuadernos, preguntas abiertas y notas de casos europeos." },
  },
  en: {
    line1: ["Deliber", "Observatory"],
    line2: ["Innovation", "Democracy"],
    about: { title: "What we do", body: "We research the quality of democracy, participation and democratic innovation." },
    publications: { title: "Publications", body: "Essays, open questions and notes on European cases." },
  },
};

/*
 * Titular en dos líneas del mismo cuerpo, con el logo girando entre las palabras:
 * «Deliber ◎ Observatorio ◎» / «Innovación ◎ Democracia».
 * Se ajusta solo para que la línea más larga llene el ancho. Antes de medir (SSR) usa un cuerpo
 * aproximado: la primera línea mide ~13,6 em en Inter Tight en mayúsculas con este interletraje.
 */
const TITLE =
  "text-[length:calc((100vw-2.5rem)/13.6)] lg:text-[length:min(calc((100vw-72px-5vw)/13.6),21vh)] leading-[0.9] font-normal tracking-[-0.045em] text-ink uppercase";

export function WebHero({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  return (
    <section className="grid h-[calc(100svh-57px)] min-h-[34rem] grid-rows-[auto_minmax(0,1fr)] border-b border-rule lg:h-svh lg:min-h-[36rem]">
      {/* ——— Celda superior: se ajusta al titular, con márgenes proporcionales a la letra ——— */}
      <div className={cn("overflow-hidden border-b border-rule max-lg:px-0", GUTTER)}>
        <h1 className={cn(TITLE, "pt-[0.36em] pb-[0.5em] max-lg:pt-[0.3em] max-lg:pb-[0.14em] max-lg:text-[clamp(3.5rem,17vw,8rem)]")}>
          {/* Escritorio: dos líneas que llenan el ancho. El interletraje se repite en el texto ajustado para que sea proporcional a su propio cuerpo. */}
          <span className="block max-lg:hidden">
            <FitText className="tracking-[-0.045em]" max={220}>
              {t.line1[0]} <SpinningRonda /> {t.line1[1]}{" "}
              <SpinningRonda />
              <br />
              {t.line2[0]} <SpinningRonda /> {t.line2[1]}
            </FitText>
          </span>

          {/* Móvil y tableta: una sola línea que pasa sin parar de derecha a izquierda.
              Dos copias idénticas seguidas: al desplazarse media pista, la segunda ocupa el sitio de la primera y el bucle no se nota. */}
          <span className="block [overflow-x:clip] lg:hidden">
            <span className="title-marquee flex w-max">
              {[0, 1].map((copy) => (
                <span key={copy} aria-hidden={copy === 1 ? true : undefined} className="shrink-0 pr-[0.3em] whitespace-nowrap">
                  {t.line1[0]} <SpinningRonda /> {t.line1[1]} <SpinningRonda /> {t.line2[0]} <SpinningRonda /> {t.line2[1]}{" "}
                  <SpinningRonda />
                </span>
              ))}
            </span>
          </span>
        </h1>
      </div>

      {/* ——— Celdas inferiores ——— */}
      <div className="grid min-h-0 grid-rows-2 lg:grid-cols-2 lg:grid-rows-1">
        <Link href={path(lang, "about")} data-hero-intro className="group relative block min-h-0 overflow-hidden border-b border-rule lg:border-r lg:border-b-0">
          <span className="rail-label absolute top-5 right-5 z-10 max-lg:hidden">
            <Label className="text-ink">{t.about.title}</Label>
          </span>

          <span
            style={{ animationDelay: "0.35s", "--intro-delay": "0.35s" } as React.CSSProperties}
            className="pop-in absolute inset-x-[12%] top-[7%] bottom-[38%] lg:inset-y-[12%] lg:right-[14%] lg:left-[10%]"
            aria-hidden="true"
          >
            <Consensus className="absolute inset-0 h-full w-full" />
          </span>

          <Caption
            title={t.about.title}
            body={t.about.body}
            className="right-[clamp(1.25rem,2.5vw,2.5rem)] bottom-[clamp(1.25rem,2.5vw,2.5rem)] left-[clamp(1.25rem,2.5vw,2.5rem)] lg:right-5 lg:bottom-5 lg:left-auto"
          />
        </Link>

        <Link href={path(lang, "publications")} data-hero-intro className="group relative block min-h-0 overflow-hidden">
          <span className="rail-label absolute top-5 right-5 z-10 max-lg:hidden">
            <Label className="text-ink">{t.publications.title}</Label>
          </span>

          <span
            style={{ animationDelay: "0.5s", "--intro-delay": "0.5s" } as React.CSSProperties}
            className="pop-in absolute inset-x-[12%] top-[7%] bottom-[38%] lg:inset-y-[12%] lg:right-[14%] lg:left-[10%]"
            aria-hidden="true"
          >
            <Votes className="absolute inset-0 h-full w-full" />
          </span>

          <Caption
            title={t.publications.title}
            body={t.publications.body}
            className="right-[clamp(1.25rem,2.5vw,2.5rem)] bottom-[clamp(1.25rem,2.5vw,2.5rem)] left-[clamp(1.25rem,2.5vw,2.5rem)] lg:right-5 lg:bottom-5 lg:left-auto"
          />
        </Link>
      </div>
    </section>
  );
}

/** Logo girando dentro del titular: las tres copias entran y giran a la vez. */
function SpinningRonda() {
  return (
    <span className="ronda-intro mx-[0.06em] inline-flex size-[0.74em]">
      <Ronda className="slow-spin size-full text-ink" style={{ animationDuration: "28s" }} />
    </span>
  );
}

function Caption({ title, body, className }: { title: string; body: string; className: string }) {
  return (
    <span
      className={`absolute z-10 lg:max-w-[19rem] border border-rule bg-paper p-4 text-left opacity-0 transition-all duration-300 group-hover:opacity-100 group-focus-visible:opacity-100 [@media(hover:none)]:opacity-100 max-lg:opacity-100 ${className}`}
    >
      <span className="flex items-center justify-between gap-6">
        <span className="text-[1.05rem] leading-none tracking-[-0.01em] uppercase">{title}</span>
        <Arrow />
      </span>
      <span className="mt-2 block text-sm leading-snug text-graphite">{body}</span>
    </span>
  );
}
