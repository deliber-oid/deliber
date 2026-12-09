"use client";

import { useEffect, useState } from "react";
import { CohesionMap } from "@/components/admin/cohesion-map";
import type { ClusterProfile } from "@/lib/cluster-profiles";

type Agreement = {
  id: string;
  content: string;
  supportPercent: number;
};

type GroupPoint = {
  x: number;
  y: number;
  clusterId: number;
};

type Groups =
  | { enabled: false }
  | { enabled: true; points: GroupPoint[]; profiles: ClusterProfile[] };

type Distribution = { id: string; content: string; agree: number; disagree: number; abstain: number };

type ConsensusPayload =
  | { status: "ready"; statements: Agreement[]; groups: Groups; sampleSize?: number; distribution?: Distribution[] }
  | { status: "insufficient"; message: string; groups: { enabled: false }; sampleSize?: number; distribution?: Distribution[] }
  | { status: "none"; message: string; groups: Groups; sampleSize?: number; distribution?: Distribution[] }
  | { status: "unavailable"; message: string; groups: { enabled: false }; sampleSize?: number; distribution?: Distribution[] };

type LoadState =
  | { status: "loading" }
  | { status: "ready"; statements: Agreement[]; groups: Groups; sampleSize: number; distribution: Distribution[] }
  | { status: "message"; message: string; groups: Groups; sampleSize: number; distribution: Distribution[] };

const CRITICAL_MASS =
  "La muestra no alcanza la masa crítica de 10 participantes con votos cruzados. La gráfica de grupos permanece inhabilitada. Los acuerdos se publicarán de forma automática en cuanto se alcance esa masa crítica de datos.";

function isPoint(value: unknown): value is GroupPoint {
  if (typeof value !== "object" || value === null) return false;
  const point = value as { x?: unknown; y?: unknown; clusterId?: unknown };
  return typeof point.x === "number" && typeof point.y === "number" && typeof point.clusterId === "number";
}

function isProfile(value: unknown): value is ClusterProfile {
  if (typeof value !== "object" || value === null) return false;
  const profile = value as { clusterId?: unknown; size?: unknown; color?: unknown; traits?: unknown };
  return (
    typeof profile.clusterId === "number" &&
    typeof profile.size === "number" &&
    typeof profile.color === "string" &&
    Array.isArray(profile.traits) &&
    profile.traits.every((trait) => typeof trait === "string")
  );
}

function readGroups(value: unknown): Groups {
  if (typeof value !== "object" || value === null || !("enabled" in value)) return { enabled: false };
  const groups = value as { enabled?: unknown; points?: unknown; profiles?: unknown };
  if (groups.enabled !== true) return { enabled: false };
  if (!Array.isArray(groups.points) || !groups.points.every(isPoint)) return { enabled: false };
  if (!Array.isArray(groups.profiles) || !groups.profiles.every(isProfile)) return { enabled: false };
  return { enabled: true, points: groups.points, profiles: groups.profiles };
}

function isDistribution(value: unknown): value is Distribution {
  if (typeof value !== "object" || value === null) return false;
  const item = value as { id?: unknown; content?: unknown; agree?: unknown; disagree?: unknown; abstain?: unknown };
  return (
    typeof item.id === "string" &&
    typeof item.content === "string" &&
    typeof item.agree === "number" &&
    typeof item.disagree === "number" &&
    typeof item.abstain === "number"
  );
}

function readDistribution(value: unknown): Distribution[] {
  if (!Array.isArray(value)) return [];
  return value.filter(isDistribution);
}

function readSample(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

function isAgreement(value: unknown): value is Agreement {
  if (typeof value !== "object" || value === null) return false;
  const item = value as { id?: unknown; content?: unknown; supportPercent?: unknown };
  return typeof item.id === "string" && typeof item.content === "string" && typeof item.supportPercent === "number";
}

function isPayload(value: unknown): value is ConsensusPayload {
  if (typeof value !== "object" || value === null || !("status" in value)) return false;
  const status = (value as { status: unknown }).status;
  if (status === "ready") {
    const statements = (value as { statements?: unknown }).statements;
    return Array.isArray(statements) && statements.every(isAgreement);
  }
  return (
    (status === "insufficient" || status === "none" || status === "unavailable") &&
    typeof (value as { message?: unknown }).message === "string"
  );
}

function formatSupport(percent: number): string {
  const rounded = Math.round(percent * 10) / 10;
  const text = Number.isInteger(rounded)
    ? String(rounded)
    : rounded.toLocaleString("es-ES", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  return `${text} % de respaldo`;
}

export function ProvisionalAgreements({ topicId, closed = false }: { topicId: string; closed?: boolean }) {
  const [state, setState] = useState<LoadState>({ status: "loading" });

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const response = await fetch(`/api/topic/${topicId}/consensus`, { cache: "no-store" });
        const body: unknown = await response.json().catch(() => null);
        if (!response.ok || !isPayload(body)) {
          throw new Error("Sin muestra");
        }
        if (cancelled) return;
        if (body.status === "ready") {
          setState({
            status: "ready",
            statements: body.statements,
            groups: readGroups(body.groups),
            sampleSize: readSample(body.sampleSize),
            distribution: readDistribution(body.distribution),
          });
          return;
        }
        setState({
          status: "message",
          message: body.status === "insufficient" ? CRITICAL_MASS : body.message,
          groups: body.status === "insufficient" ? { enabled: false } : readGroups(body.groups),
          sampleSize: readSample(body.sampleSize),
          distribution: readDistribution(body.distribution),
        });
      } catch {
        if (!cancelled) {
          setState({
            status: "message",
            message:
              "Los acuerdos provisionales aparecerán cuando el cálculo disponga de una muestra. Hasta entonces no se muestra ningún consenso.",
            groups: { enabled: false },
            sampleSize: 0,
            distribution: [],
          });
        }
      }
    }

    void load();
    const timer = window.setInterval(() => void load(), 20000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [topicId]);

  const groups = state.status === "loading" ? null : state.groups;

  return (
    <section className="tile space-y-3 px-5 py-5" aria-labelledby="provisional-agreements">
      <div className="space-y-2">
        <h2 id="provisional-agreements" className="text-lg font-semibold tracking-tight">
          {closed ? "Acuerdos finales" : "Acuerdos provisionales"}
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          {closed
            ? "Afirmaciones que cerraron el trámite con un consenso transversal superior al 65 % en todos los grupos. La votación ya no admite cambios."
            : "Afirmaciones puente: más del 65 % de acuerdo a la vez en todos los grupos detectados. El resultado es provisional y se actualiza con la participación."}
        </p>
      </div>
      <div aria-live="polite">
        {state.status === "loading" ? (
          <p className="text-sm text-muted-foreground">Consultando los acuerdos provisionales…</p>
        ) : null}
        {state.status === "message" ? (
          <p className="text-sm leading-relaxed text-muted-foreground">{state.message}</p>
        ) : null}
        {state.status !== "loading" ? (
          <p className="text-sm leading-relaxed text-muted-foreground">
            Los porcentajes describen a quienes participaron ({state.sampleSize}), no al conjunto del municipio.
          </p>
        ) : null}
        {state.status === "ready" ? (
          <ol className="space-y-3">
            {state.statements.map((statement, index) => (
              <li key={statement.id} className="border-t border-border pt-3 first:border-t-0 first:pt-0">
                <p className="text-xs font-medium text-muted-foreground">Acuerdo {index + 1}</p>
                <p className="mt-1 text-sm leading-relaxed">{statement.content}</p>
                <p className="terminal-numeric mt-1 text-xs text-muted-foreground">
                  {formatSupport(statement.supportPercent)} entre quienes participaron
                </p>
              </li>
            ))}
          </ol>
        ) : null}
        {state.status !== "loading" && state.distribution.length > 0 ? (
          <ul className="space-y-3">
            {state.distribution.map((item) => (
              <li key={item.id} className="border-t border-border pt-3">
                <p className="text-sm leading-relaxed">{item.content}</p>
                <p className="terminal-numeric mt-1 text-xs text-muted-foreground">
                  {item.agree} de acuerdo · {item.disagree} en desacuerdo · {item.abstain} paso
                </p>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      {groups?.enabled ? (
        <CohesionMap points={groups.points} profiles={groups.profiles} />
      ) : groups ? (
        <div className="tile-muted px-4 py-5" aria-disabled="true">
          <p className="text-sm font-semibold">Gráfica de grupos</p>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Inhabilitada hasta 30 personas con votos cruzados. No se dibuja el plano de grupos.
          </p>
        </div>
      ) : null}
    </section>
  );
}
