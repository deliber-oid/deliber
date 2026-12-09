"use client";

import { useEffect, useRef, useState } from "react";
import { Ronda } from "@/components/web/figures";

/**
 * Logo del pie con la animación del titular de Inicio: gira rápido al aparecer en pantalla,
 * frena y se queda en su giro lento. La entrada se lanza al llegar al pie, no al cargar.
 */
export function FooterMark() {
  const ref = useRef<HTMLSpanElement>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setSeen(true);
          observer.disconnect();
        }
      },
      { threshold: 0.6 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <span ref={ref} className={seen ? "ronda-intro inline-flex size-7 shrink-0" : "inline-flex size-7 shrink-0"} aria-hidden="true">
      <Ronda className="slow-spin size-full text-ink [animation-duration:28s]" />
    </span>
  );
}
