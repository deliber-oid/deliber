import { CohesionMap } from "@/components/admin/cohesion-map";
import type { ClusterProfile } from "@/lib/cluster-profiles";
import { insufficientSampleMessage, sampleAllowsClustering } from "@/lib/sample-threshold";
import type { AnalyticsResult } from "@/server/analytics/client";

type MapPoint = { x: number; y: number; clusterId: number };

export function GroupsPanel({
  participants,
  approvedStatements,
  analytics,
  points,
  profiles,
}: {
  participants: number;
  approvedStatements: number;
  analytics: AnalyticsResult;
  points: MapPoint[];
  profiles: ClusterProfile[];
}) {
  const enough = sampleAllowsClustering(participants, approvedStatements);

  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold tracking-tight">Grupos de opinión</h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">
          El plano sitúa cada sesión según su patrón de voto, tras reducir las respuestas a dos ejes y agruparlas. No
          identifica a la persona.
        </p>
      </div>
      {!enough ? (
        <p className="tile-accent px-4 py-4 text-sm leading-relaxed" role="status">
          {insufficientSampleMessage(participants, approvedStatements)}
        </p>
      ) : analytics.status !== "ready" ? (
        <p className="tile-accent px-4 py-4 text-sm leading-relaxed" role="status">
          {analytics.message} No se proyecta un plano incompleto.
        </p>
      ) : (
        <>
          <dl className="grid gap-3 sm:grid-cols-3">
            <div className="tile px-4 py-4">
              <dt className="text-xs text-muted-foreground">Varianza de los dos ejes</dt>
              <dd className="mt-1 text-2xl font-medium tracking-tight">
                {analytics.summary.explained_variance_percent.toLocaleString("es-ES")} %
              </dd>
              <p className="mt-1 text-xs text-muted-foreground">
                Eje 1 {analytics.summary.component_variance_percent[0].toLocaleString("es-ES")} % · Eje 2{" "}
                {analytics.summary.component_variance_percent[1].toLocaleString("es-ES")} %
              </p>
            </div>
            <div className="tile px-4 py-4">
              <dt className="text-xs text-muted-foreground">Grupos identificados</dt>
              <dd className="mt-1 text-2xl font-medium tracking-tight">{analytics.summary.clusters}</dd>
            </div>
            <div className="tile px-4 py-4">
              <dt className="text-xs text-muted-foreground">Participantes analizados</dt>
              <dd className="mt-1 text-2xl font-medium tracking-tight">{analytics.summary.participants}</dd>
            </div>
          </dl>
          <CohesionMap points={points} profiles={profiles} />
        </>
      )}
    </section>
  );
}
