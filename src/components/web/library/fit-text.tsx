"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Ancho desde el que se ajusta el texto cuando `mobileWrap` está activo (el `sm` de Tailwind). */
const SM = "(min-width: 640px)";

/**
 * Texto que ocupa todo el ancho de su caja: su línea más larga, sin partirse, la llena.
 * Solo usa spans, así que vale dentro de un titular.
 * Antes de medir (SSR) usa el tamaño de `className`, así que no hay salto brusco.
 *
 * Con `mobileWrap`, por debajo de `sm` no se ajusta: el texto fluye y se parte solo con el cuerpo del titular,
 * y los <br> marcados `max-sm:hidden` desaparecen. Así el titular existe una sola vez en el HTML.
 */
export function FitText({
  children,
  className,
  max = 360,
  fill = 1,
  mobileWrap = false,
}: {
  children: ReactNode;
  className?: string;
  max?: number;
  /** Parte del ancho que ocupa la línea más larga (1 = todo). */
  fill?: number;
  mobileWrap?: boolean;
}) {
  const box = useRef<HTMLSpanElement>(null);
  const text = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const fit = () => {
      const outer = box.current;
      const inner = text.current;
      if (!outer || !inner) return;
      if (mobileWrap && !window.matchMedia(SM).matches) {
        inner.style.fontSize = "";
        return;
      }
      inner.style.fontSize = "100px";
      const width = inner.scrollWidth;
      if (!width) return;
      const target = fill * outer.clientWidth;
      const first = Math.min(max, (100 * target) / width);
      inner.style.fontSize = `${first}px`;
      // Segunda medida: con tamaño óptico, la letra no escala en proporción exacta.
      const measured = inner.scrollWidth;
      if (measured && first < max) inner.style.fontSize = `${Math.min(max, (first * target) / measured)}px`;
    };
    fit();
    const observer = new ResizeObserver(fit);
    if (box.current) observer.observe(box.current);
    document.fonts?.ready.then(fit).catch(() => {});
    return () => observer.disconnect();
  }, [max, fill, mobileWrap]);

  // Solo recorta en horizontal: las tildes de las mayúsculas sobresalen por arriba con interlineados apretados.
  // El relleno derecho reserva sitio para la última letra: con interletraje negativo y letras como la A,
  // su trazo sobresale ~0,05em de la caja y el recorte se la comía.
  return (
    <span ref={box} className="block w-full" style={{ overflowX: "clip" }}>
      <span
        ref={text}
        className={cn(
          "inline-block whitespace-nowrap",
          mobileWrap && "pr-[0.07em] max-sm:inline max-sm:whitespace-normal max-sm:pr-0",
          className,
        )}
        style={mobileWrap ? undefined : { paddingRight: "0.07em" }}
      >
        {children}
      </span>
    </span>
  );
}

/** Titular de dos líneas: en móvil fluye; desde tableta, la línea más larga llena el ancho. */
export function SplitTitle({ lines }: { lines: readonly [string, string] | readonly string[] }) {
  return (
    <FitText max={80} fill={0.8} mobileWrap>
      {lines[0]} <br className="max-sm:hidden" />
      {lines[1]}
    </FitText>
  );
}
