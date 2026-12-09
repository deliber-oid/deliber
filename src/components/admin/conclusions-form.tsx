"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export function ConclusionsForm({
  topicId,
  initial,
  closed = false,
}: {
  topicId: string;
  initial: string;
  closed?: boolean;
}) {
  const router = useRouter();
  const [text, setText] = useState(closed ? "" : initial);
  const [pending, setPending] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save() {
    setPending(true);
    setError(null);
    setSaved(false);
    try {
      const response = await fetch(`/api/admin/topics/${topicId}/conclusions`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const body = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) {
        setError(body?.error ?? "No se han guardado las conclusiones.");
        return;
      }
      setSaved(true);
      router.refresh();
    } catch {
      setError("No se han guardado las conclusiones.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="tile space-y-3 px-4 py-4">
      <label htmlFor="technical-conclusions" className="text-sm font-semibold">
        {closed ? "Añadido posterior al cierre" : "Conclusiones de la ponencia técnica"}
      </label>
      <p className="text-sm leading-relaxed text-muted-foreground">
        {closed
          ? "El texto congelado al cerrar no se reescribe. Lo que guardes queda fechado detrás de ese texto en el informe."
          : "Este texto lo redacta el administrador y entra en el informe oficial. No lo genera el sistema. Al cerrar el trámite queda congelado."}
      </p>
      <Textarea
        id="technical-conclusions"
        value={text}
        maxLength={8000}
        onChange={(event) => {
          setText(event.target.value.slice(0, 8000));
          setSaved(false);
        }}
      />
      <div className="flex flex-wrap items-center gap-3">
        <Button type="button" disabled={pending} onClick={() => void save()}>
          {pending ? "Guardando…" : closed ? "Añadir al informe" : "Guardar conclusiones"}
        </Button>
        {saved ? (
          <p className="text-sm text-[#146C36]" role="status">
            Conclusiones guardadas. La previsualización y el PDF las incluyen.
          </p>
        ) : null}
      </div>
      {error ? (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
