type GroupBar = {
  clusterId: number;
  agreeRatio: number;
  color: string;
};

export type InsightRow = {
  id: string;
  content: string;
  groups: GroupBar[];
};

function SupportBars({ groups }: { groups: GroupBar[] }) {
  return (
    <div className="mt-3 space-y-1.5">
      {groups.map((group) => (
        <div key={group.clusterId} className="grid grid-cols-[4.5rem_1fr_3rem] items-center gap-2 text-xs">
          <span>Grupo {group.clusterId}</span>
          <span className="h-1.5 overflow-hidden rounded-full bg-muted">
            <span className="block h-1.5 rounded-full" style={{ width: `${Math.max(0, Math.min(1, group.agreeRatio)) * 100}%`, background: group.color }} />
          </span>
          <span className="terminal-numeric text-right">{Math.round(group.agreeRatio * 100)} %</span>
        </div>
      ))}
    </div>
  );
}

function Table({ title, rows, empty }: { title: string; rows: InsightRow[]; empty: string }) {
  return (
    <section>
      <h3 className="text-base font-semibold tracking-tight">{title}</h3>
      {rows.length === 0 ? (
        <p className="mt-3 tile px-4 py-4 text-sm text-muted-foreground">{empty}</p>
      ) : (
        <ul className="tile mt-3 divide-y overflow-hidden">
          {rows.map((row) => (
            <li key={row.id} className="px-4 py-3">
              <p className="text-sm leading-relaxed">{row.content}</p>
              <SupportBars groups={row.groups} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function InsightTables({ bridges, conflicts }: { bridges: InsightRow[]; conflicts: InsightRow[] }) {
  return (
    <div className="grid gap-8">
      <Table
        title="Afirmaciones puente"
        rows={bridges}
        empty="Ninguna afirmación supera el 65 % de acuerdo en todos los grupos."
      />
      <Table
        title="Afirmaciones polarizantes"
        rows={conflicts}
        empty="Ninguna afirmación enfrenta a los grupos con los umbrales aplicados."
      />
    </div>
  );
}
