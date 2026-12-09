"use client";

import { useEffect, useState } from "react";
import { Label } from "@/components/web/ui";

type Props = {
  title: string;
  /** Ruta de la publicación, p. ej. /publicaciones/mi-texto */
  path: string;
  /** Dirección de respaldo para el primer pintado (servidor). */
  fallbackUrl: string;
};

/**
 * Botones para compartir. La dirección se toma del propio navegador al cargar la página,
 * así el enlace compartido es siempre el del dominio en el que se está leyendo.
 */
export function ShareLinks({ title, path, fallbackUrl }: Props) {
  const [url, setUrl] = useState(fallbackUrl);

  useEffect(() => {
    setUrl(`${window.location.origin}${path}`);
  }, [path]);

  const links = [
    { label: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}` },
    { label: "Bluesky", href: `https://bsky.app/intent/compose?text=${encodeURIComponent(`${title} ${url}`)}` },
    { label: "Email", href: `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(`${title}\n\n${url}`)}` },
  ];

  return (
    <ul className="mt-4 flex flex-wrap gap-2">
      {links.map((item) => (
        <li key={item.label}>
          <a
            href={item.href}
            {...(item.label === "Email" ? {} : { target: "_blank", rel: "noopener noreferrer" })}
            className="inline-flex border border-rule px-3 py-2 transition-colors hover:bg-ink hover:text-paper"
          >
            <Label>{item.label}</Label>
          </a>
        </li>
      ))}
    </ul>
  );
}
