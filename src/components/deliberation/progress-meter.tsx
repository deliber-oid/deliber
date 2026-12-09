type ProgressMeterProps = {
  voted: number;
  total: number;
};

export function ProgressMeter({ voted, total }: ProgressMeterProps) {
  const percent = total === 0 ? 0 : Math.min(100, Math.round((voted / total) * 100));
  const label =
    total === 0 ? "Sin afirmaciones publicadas" : `${Math.min(voted, total)} de ${total} afirmaciones votadas`;

  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <p className="font-semibold text-foreground">{label}</p>
        <p className="terminal-numeric text-muted-foreground">{percent}%</p>
      </div>
      <div
        className="h-2 overflow-hidden rounded-full bg-muted"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={Math.min(voted, total)}
        aria-valuetext={label}
      >
        <div
          className="h-full rounded-full bg-accent transition-[width] duration-300 ease-out motion-reduce:transition-none"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
