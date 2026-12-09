"use client";

import { useState } from "react";
import type { PublicDocument } from "@/lib/prior-briefing";

function formatBytes(size: number): string {
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${Math.round(size / 1024).toLocaleString("es-ES")} KB`;
  return `${(size / (1024 * 1024)).toLocaleString("es-ES", { maximumFractionDigits: 1 })} MB`;
}

function kindLabel(mimeType: string): string {
  if (mimeType.startsWith("application/pdf")) return "PDF";
  if (mimeType.startsWith("text/")) return "Texto";
  if (mimeType.startsWith("image/")) return "Imagen";
  return "Archivo";
}

export function DocumentReader({ documents }: { documents: PublicDocument[] }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [text, setText] = useState<string | null>(null);
  const [textError, setTextError] = useState<string | null>(null);
  const open = documents.find((document) => document.id === openId) ?? null;

  async function openDocument(document: PublicDocument) {
    setOpenId(document.id);
    setText(null);
    setTextError(null);
    if (!document.mimeType.startsWith("text/")) return;
    try {
      const response = await fetch(`/api/documents/${document.id}`, { cache: "no-store" });
      if (!response.ok) {
        setTextError("No se ha podido leer el documento.");
        return;
      }
      setText(await response.text());
    } catch {
      setTextError("No se ha podido leer el documento.");
    }
  }

  if (documents.length === 0) {
    return (
      <p className="tile px-5 py-4 text-sm text-muted-foreground">
        El ayuntamiento todavía no ha incorporado documentos para leer en esta consulta.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      <ul className="tile divide-y overflow-hidden">
        {documents.map((document) => {
          const selected = document.id === openId;
          return (
            <li key={document.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
              <div>
                <p className="text-sm font-medium">{document.title}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {kindLabel(document.mimeType)} · {formatBytes(document.sizeBytes)} · {document.fileName}
                </p>
              </div>
              <button
                type="button"
                className="text-sm font-medium text-highlight-ink underline-offset-2 hover:underline"
                aria-expanded={selected}
                onClick={() => {
                  if (selected) {
                    setOpenId(null);
                    setText(null);
                    return;
                  }
                  void openDocument(document);
                }}
              >
                {selected ? "Cerrar" : "Leer aquí"}
              </button>
            </li>
          );
        })}
      </ul>
      {open ? (
        <div className="tile overflow-hidden">
          <p className="border-b px-4 py-3 text-sm font-medium">{open.title}</p>
          {open.mimeType.startsWith("text/") ? (
            textError ? (
              <p className="px-4 py-4 text-sm text-destructive" role="alert">
                {textError}
              </p>
            ) : text === null ? (
              <p className="px-4 py-4 text-sm text-muted-foreground">Abriendo el texto…</p>
            ) : (
              <pre className="max-h-[70vh] overflow-auto whitespace-pre-wrap px-4 py-4 text-sm leading-relaxed">
                {text}
              </pre>
            )
          ) : open.mimeType.startsWith("image/") ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={`/api/documents/${open.id}`} alt={open.title} className="max-h-[70vh] w-full object-contain" />
          ) : (
            <iframe title={open.title} src={`/api/documents/${open.id}`} className="h-[70vh] w-full bg-white" />
          )}
        </div>
      ) : null}
    </div>
  );
}
