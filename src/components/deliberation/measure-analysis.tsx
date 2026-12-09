export function MeasureAnalysis({
  pointsFor,
  pointsAgainst,
}: {
  pointsFor: string[];
  pointsAgainst: string[];
}) {
  if (pointsFor.length === 0 && pointsAgainst.length === 0) return null;

  return (
    <section className="mt-3" aria-label="Análisis de la medida">
      <h2 className="px-1 text-sm font-semibold">Análisis de esta medida</h2>
      <p className="mt-1 px-1 text-xs leading-relaxed text-muted-foreground">
        Preparado por el ayuntamiento para leerlo antes de votar. No sustituye tu criterio.
      </p>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div className="rounded-[1.35rem] bg-[#E7F6EE] px-4 py-4">
          <h3 className="text-sm font-semibold text-[#146C36]">Puntos a favor</h3>
          {pointsFor.length === 0 ? (
            <p className="mt-2 text-sm text-[#146C36]/80">No constan.</p>
          ) : (
            <ul className="mt-2 space-y-2 text-sm leading-relaxed">
              {pointsFor.map((point, index) => (
                <li key={`${index}-${point}`}>{point}</li>
              ))}
            </ul>
          )}
        </div>
        <div className="rounded-[1.35rem] bg-[#FDECEF] px-4 py-4">
          <h3 className="text-sm font-semibold text-[#9F1239]">Puntos en contra</h3>
          {pointsAgainst.length === 0 ? (
            <p className="mt-2 text-sm text-[#9F1239]/80">No constan.</p>
          ) : (
            <ul className="mt-2 space-y-2 text-sm leading-relaxed">
              {pointsAgainst.map((point, index) => (
                <li key={`${index}-${point}`}>{point}</li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
