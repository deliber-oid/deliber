import { DownloadOpenDataButton } from "@/components/admin/download-open-data-button";
import { ANALYTICAL_PARAMETERS } from "@/lib/analytical-parameters";
import { formatExactDateTime } from "@/lib/format-date";
import { buildActivityLog } from "@/server/audit/activity";
import type { AnalyticsResult } from "@/server/analytics/client";
import type { AuditSummary } from "@/server/audit/census";
import type { Statement, Topic } from "@/types/domain";

function formatPercent(value: number): string {
  return `${value.toLocaleString("es-ES", { maximumFractionDigits: 2 })} %`;
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="tile px-4 py-4">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="terminal-numeric mt-2 text-3xl leading-none">{value}</dd>
    </div>
  );
}

export function AuditPanel({
  topicId,
  topic,
  statements,
  summary,
  analytics,
}: {
  topicId: string;
  topic: Topic;
  statements: Statement[];
  summary: AuditSummary;
  analytics: AnalyticsResult;
}) {
  const certified =
    summary.invalidIdentifiers === 0 &&
    summary.repeatedIdentifiers === 0 &&
    summary.duplicateVotes === 0 &&
    summary.unidentifiedVotes === 0 &&
    summary.otherVotes === 0;
  const activity = buildActivityLog(topic, statements);
  const consistency =
    analytics.status === "ready"
      ? formatPercent(analytics.summary.explained_variance_percent)
      : null;

  return (
    <section className="space-y-8">
      <div>
        <h2 className="text-lg font-semibold tracking-tight">Auditoría</h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">
          Fiscalización del expediente para la secretaría y la delegación de protección de datos. Las cifras salen de
          los registros almacenados.
        </p>
      </div>

      <div className="space-y-3">
        <h3 className="text-base font-semibold tracking-tight">Certificación de censo ciego</h3>
        <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">
          El registro no tiene columnas de nombre, correo ni dirección IP. La sesión ciudadana es un identificador
          aleatorio que no se conserva: solo se guarda su resumen SHA-256, irreversible. La no duplicidad no usa datos
          personales. Un índice único de afirmación y participante admite un solo voto vigente por frase, conforme al
          principio de minimización del artículo 5 del RGPD.
        </p>
        <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Metric label="Participantes únicos" value={String(summary.participants)} />
          <Metric label="Registros de sesión" value={String(summary.registered)} />
          <Metric label="Votos computados" value={String(summary.validVotes)} />
          <Metric label="Votos repetidos" value={String(summary.duplicateVotes)} />
        </dl>
        <p className="tile-accent px-4 py-4 text-sm leading-relaxed" role="status">
          {certified
            ? summary.registered === 0
              ? "Certificación: el censo está vacío y no contiene datos personales."
              : `Certificación: los ${summary.participants} participantes constan solo con resúmenes SHA-256 de 64 caracteres. No hay identificadores repetidos ni dos votos de la misma sesión sobre la misma afirmación.`
            : `No se certifica el censo ciego. Identificadores que no son SHA-256: ${summary.invalidIdentifiers}. Identificadores repetidos: ${summary.repeatedIdentifiers}. Votos repetidos: ${summary.duplicateVotes}. Votos sin identificador disociado: ${summary.unidentifiedVotes}.`}
        </p>
      </div>

      <div className="space-y-3">
        <h3 className="text-base font-semibold tracking-tight">Registro de actividad del expediente</h3>
        <ol className="grid items-start gap-3 lg:grid-cols-2">
          {activity.map((entry, index) => (
            <li key={`${entry.title}-${entry.at ?? "sin-fecha"}-${index}`} className="tile px-4 py-4">
              <p className="text-sm font-semibold">{entry.title}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {entry.at ? formatExactDateTime(entry.at) : "Sin marca temporal"}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{entry.detail}</p>
            </li>
          ))}
        </ol>
      </div>

      <div className="grid items-start gap-3 lg:grid-cols-2">
      <div className="tile px-5 py-5">
        <h3 className="text-base font-semibold tracking-tight">Parámetros analíticos aplicados</h3>
        <dl className="mt-4 space-y-3 text-sm">
          <div>
            <dt className="text-muted-foreground">Versión del algoritmo</dt>
            <dd className="mt-1 font-medium">{ANALYTICAL_PARAMETERS.version}</dd>
            <dd className="mt-1 text-muted-foreground">{ANALYTICAL_PARAMETERS.algorithm}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Umbrales</dt>
            <dd className="mt-1">{ANALYTICAL_PARAMETERS.bridge}</dd>
            <dd className="mt-1">{ANALYTICAL_PARAMETERS.conflict}</dd>
            <dd className="mt-1">{ANALYTICAL_PARAMETERS.neutral}</dd>
            <dd className="mt-1 text-muted-foreground">{ANALYTICAL_PARAMETERS.sample}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Consistencia matemática del agrupamiento</dt>
            <dd className="mt-1 font-medium">
              {consistency
                ? `${consistency} de la varianza queda en los dos ejes principales.`
                : analytics.status === "ready"
                  ? "Sin porcentaje."
                  : `${analytics.message} No hay porcentaje de consistencia porque el agrupamiento no se ha ejecutado.`}
            </dd>
            {analytics.status === "ready" ? (
              <dd className="mt-1 text-muted-foreground">
                Eje 1 {formatPercent(analytics.summary.component_variance_percent[0])}. Eje 2{" "}
                {formatPercent(analytics.summary.component_variance_percent[1])}. Grupos: {analytics.summary.clusters}.
              </dd>
            ) : null}
          </div>
        </dl>
      </div>

      <div className="tile px-5 py-5">
        <h3 className="text-base font-semibold tracking-tight">Datos abiertos</h3>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          CSV en UTF-8 para la reutilización prevista en la Ley 19/2013. Cada fila es un voto: marca temporal en formato
          ISO 8601, los ocho primeros caracteres del identificador anónimo, el identificador y el texto de la afirmación,
          el eje del artículo 133.1 y el sentido del voto. No incluye el identificador completo ni datos personales.
        </p>
        <div className="mt-4">
          <DownloadOpenDataButton topicId={topicId} />
        </div>
      </div>
      </div>
    </section>
  );
}
