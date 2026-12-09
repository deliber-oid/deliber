"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

export function DownloadReportButton({ topicId }: { topicId: string }) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function download() {
    setPending(true);
    setError(null);
    try {
      const response = await fetch(`/api/admin/generate-report/${topicId}`, { method: "POST" });
      if (!response.ok) {
        const body = (await response.json().catch(() => null)) as { error?: string } | null;
        setError(body?.error ?? "No se ha podido generar el informe.");
        return;
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      const named = response.headers.get("Content-Disposition")?.match(/filename="([^"]+)"/)?.[1];
      link.download = named || "informe-consulta-previa.pdf";
      link.click();
      URL.revokeObjectURL(url);
    } catch {
      setError("No se ha podido generar el informe.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div>
      <Button type="button" size="lg" onClick={download} disabled={pending}>
        {pending ? "Generando el informe…" : "Generar y Descargar Informe Preceptivo Art. 133 LPAC (.PDF)"}
      </Button>
      {error ? <p className="mt-2 max-w-xl text-sm text-destructive">{error}</p> : null}
    </div>
  );
}
