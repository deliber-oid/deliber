import { formatRatio } from "@/lib/participation";

type Metric = {
  label: string;
  value: string;
  note: string;
};

export function MetricStrip({
  voters,
  approved,
  completion,
  clusters,
}: {
  voters: number;
  approved: number;
  completion: number | null;
  clusters: number | null;
}) {
  const items: Metric[] = [
    {
      label: "Participantes",
      value: String(voters),
      note: "Sesiones que emitieron al menos un voto. No es el padrón.",
    },
    {
      label: "Afirmaciones procesadas",
      value: String(approved),
      note: "Afirmaciones aprobadas que entran en la votación.",
    },
    {
      label: "Ratio de participación",
      value: formatRatio(completion),
      note: "Votos observados sobre participantes y afirmaciones. No es población.",
    },
    {
      label: "Grupos de opinión",
      value: clusters === null ? "No disponible" : String(clusters),
      note: "Agrupación del plano de votos. No es una clasificación ideológica.",
    },
  ];

  return (
    <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((item, index) => (
        <div key={item.label} className={index === 0 ? "tile-accent px-4 py-4" : "tile px-4 py-4"}>
          <dt className="text-sm font-medium text-muted-foreground">{item.label}</dt>
          <dd className="terminal-numeric mt-3 text-[clamp(1.8rem,2vw,2.4rem)] leading-none">{item.value}</dd>
          <dd className="mt-2 text-xs leading-relaxed text-muted-foreground">{item.note}</dd>
        </div>
      ))}
    </dl>
  );
}
