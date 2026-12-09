"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { InsightRow } from "@/components/admin/insight-tables";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export type ConsensusItem = InsightRow & {
  note: string;
  hint: string;
};

function SupportBars({ groups }: { groups: InsightRow["groups"] }) {
  if (groups.length === 0) return null;
  return (
    <div className="mt-3 space-y-1.5">
      {groups.map((group) => (
        <div key={group.clusterId} className="grid grid-cols-[4.5rem_1fr_3rem] items-center gap-2 text-xs">
          <span>Grupo {group.clusterId}</span>
          <span className="h-1.5 overflow-hidden rounded-full bg-muted">
            <span
              className="block h-1.5 rounded-full"
              style={{ width: `${Math.max(0, Math.min(1, group.agreeRatio)) * 100}%`, background: group.color }}
            />
          </span>
          <span className="terminal-numeric text-right">{Math.round(group.agreeRatio * 100)} %</span>
        </div>
      ))}
    </div>
  );
}

function NoteField({ topicId, item }: { topicId: string; item: ConsensusItem }) {
  const router = useRouter();
  const [note, setNote] = useState(item.note);
  const [pending, setPending] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save() {
    setPending(true);
    setError(null);
    setSaved(false);
    try {
      const response = await fetch(`/api/admin/topics/${topicId}/statements/${item.id}/note`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ note }),
      });
      const body = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) {
        setError(body?.error ?? "No se ha guardado la valoración.");
        return;
      }
      setSaved(true);
      router.refresh();
    } catch {
      setError("No se ha guardado la valoración.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="mt-3 space-y-2">
      <label className="text-xs font-semibold" htmlFor={`note-${item.id}`}>
        Valoración técnica
      </label>
      <Textarea
        id={`note-${item.id}`}
        value={note}
        maxLength={2000}
        placeholder="Comentario del técnico para el expediente. No se muestra a la ciudadanía."
        onChange={(event) => {
          setNote(event.target.value.slice(0, 2000));
          setSaved(false);
        }}
      />
      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" variant="outline" disabled={pending} onClick={() => void save()}>
          {pending ? "Guardando…" : "Guardar valoración"}
        </Button>
        {saved ? <p className="text-xs text-[#146C36]">Valoración guardada.</p> : null}
        {error ? (
          <p className="text-xs text-destructive" role="alert">
            {error}
          </p>
        ) : null}
      </div>
    </div>
  );
}

function Column({
  title,
  description,
  items,
  empty,
  topicId,
}: {
  title: string;
  description: string;
  items: ConsensusItem[];
  empty: string;
  topicId: string;
}) {
  return (
    <section className="space-y-3">
      <div>
        <h3 className="text-base font-semibold tracking-tight">{title}</h3>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{description}</p>
      </div>
      {items.length === 0 ? (
        <p className="tile px-4 py-4 text-sm text-muted-foreground">{empty}</p>
      ) : (
        <ul className="grid items-start gap-3 lg:grid-cols-2">
          {items.map((item) => (
            <li key={item.id} className="tile px-4 py-4">
              <p className="text-sm leading-relaxed">{item.content}</p>
              <p className="mt-1 text-xs text-muted-foreground">{item.hint}</p>
              <SupportBars groups={item.groups} />
              <NoteField topicId={topicId} item={item} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function ConsensusBoard({
  topicId,
  bridges,
  conflicts,
  neutrals,
}: {
  topicId: string;
  bridges: ConsensusItem[];
  conflicts: ConsensusItem[];
  neutrals: ConsensusItem[];
}) {
  return (
    <div className="grid gap-8">
      <Column
        topicId={topicId}
        title="Consensos"
        description="Más del 65 % de apoyo a la vez en todos los grupos. Son los acuerdos que cohesionan."
        items={bridges}
        empty="Ninguna afirmación supera el 65 % de apoyo en todos los grupos."
      />
      <Column
        topicId={topicId}
        title="Conflictos"
        description="Un grupo se sitúa a favor y otro en contra. Marcan las líneas rojas del debate."
        items={conflicts}
        empty="Ninguna afirmación enfrenta a los grupos con los umbrales aplicados."
      />
      <Column
        topicId={topicId}
        title="Neutras"
        description="Dispersión, abstención alta o ausencia de un posicionamiento claro."
        items={neutrals}
        empty="No quedan afirmaciones sin un acuerdo transversal ni un conflicto."
      />
    </div>
  );
}
