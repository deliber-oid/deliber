import type { ReportModel, ReportStatement } from "@/server/reports/model";

function Blocks({ items }: { items: ReportStatement[] }) {
  if (items.length === 0) return <p className="text-sm text-muted-foreground">No constan.</p>;
  return (
    <div className="space-y-3">
      {items.map((item) => (
        <article key={item.content} className="border-b border-black/10 pb-3">
          <p className="text-sm font-semibold">{item.content}</p>
          <p className="mt-1 text-sm leading-relaxed">{item.detail}</p>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{item.groups}</p>
          {item.note ? <p className="mt-1 text-sm italic leading-relaxed">Valoración técnica: {item.note}</p> : null}
        </article>
      ))}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid gap-1 border-b border-black/10 py-2 sm:grid-cols-[12rem_1fr]">
      <dt className="text-sm font-semibold">{label}</dt>
      <dd className="text-sm leading-relaxed">{value}</dd>
    </div>
  );
}

export function ReportPreview({ model }: { model: ReportModel }) {
  return (
    <article className="mx-auto w-full max-w-[210mm] bg-white px-8 py-10 text-[#1c1915] shadow-sm ring-1 ring-black/10">
      <p className="text-xs font-semibold uppercase tracking-wide">Informe oficial de retorno · artículo 133.1 LPAC</p>
      <h2 className="mt-3 font-serif text-3xl leading-tight">{model.title}</h2>
      <p className="mt-3 text-sm leading-relaxed">{model.lead}</p>
      <p className="mt-2 text-sm italic text-[#3f3a34]">
        Generada el {model.generatedAt}. {model.signatureNote}
      </p>

      <h3 className="mt-8 font-serif text-xl">Portada y datos del expediente</h3>
      <dl className="mt-3">
        <Row label="Expediente" value={model.fileNumber} />
        <Row label="Concejalía promotora" value={model.department} />
        <Row label="Apertura oficial" value={model.officialOpen} />
        <Row label="Cierre oficial" value={model.officialClose} />
        <Row label="Estado" value={model.statusLabel} />
        <Row label="Participación auditada" value={model.participationVolume} />
      </dl>

      <h3 className="mt-8 font-serif text-xl">Problemas contrastados con la ciudadanía</h3>
      <p className="mt-2 text-sm italic text-[#3f3a34]">Artículo 133.1.a. Consenso transversal: más del 65 % en todos los grupos.</p>
      {model.problemGap ? <p className="mt-2 text-sm leading-relaxed">{model.problemGap}</p> : null}
      {model.problemStatements.length === 0 && model.problemRemainder.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">No constan.</p>
      ) : null}
      {model.problemStatements.length > 0 ? (
        <div className="mt-3">
          <Blocks items={model.problemStatements} />
        </div>
      ) : null}
      {model.problemRemainder.length > 0 ? (
        <>
          <p className="mt-4 text-sm font-semibold">{model.problemRemainderLabel}</p>
          <div className="mt-2">
            <Blocks items={model.problemRemainder} />
          </div>
        </>
      ) : null}

      <h3 className="mt-8 font-serif text-xl">Urgencia y oportunidad regulatoria</h3>
      <p className="mt-2 text-sm leading-relaxed">{model.necessityFraming}</p>
      {model.necessityGap ? <p className="mt-2 text-sm leading-relaxed">{model.necessityGap}</p> : null}
      <div className="mt-3">
        <Blocks items={model.necessityStatements} />
      </div>

      <h3 className="mt-8 font-serif text-xl">Objetivos prioritarios frente a líneas rojas</h3>
      <p className="mt-3 text-sm font-semibold">Objetivos prioritarios</p>
      <div className="mt-2">
        <Blocks items={model.objectiveStatements} />
      </div>
      <p className="mt-4 text-sm font-semibold">Líneas rojas del conflicto</p>
      <p className="mt-2 text-sm leading-relaxed">{model.conflictIntro}</p>
      {model.conflictGap ? <p className="mt-2 text-sm leading-relaxed">{model.conflictGap}</p> : null}
      <div className="mt-3">
        <Blocks items={model.conflicts} />
      </div>

      <h3 className="mt-8 font-serif text-xl">Soluciones y alternativas con consenso transversal</h3>
      <p className="mt-2 text-sm italic text-[#3f3a34]">Artículo 133.1.d. Apoyo superior al 65 % en todos los grupos.</p>
      {model.agreementGap ? <p className="mt-2 text-sm leading-relaxed">{model.agreementGap}</p> : null}
      <div className="mt-3">
        <Blocks items={model.agreements} />
      </div>

      <h3 className="mt-8 font-serif text-xl">Conclusiones de la ponencia técnica</h3>
      <p className="mt-2 text-sm leading-relaxed">{model.technicalConclusions}</p>
      {model.conclusionsAddenda.map((line) => (
        <p key={line} className="mt-2 text-sm leading-relaxed">
          Añadido posterior al cierre: {line}
        </p>
      ))}
      {model.scopeNote ? <p className="mt-2 text-sm leading-relaxed">Alcance de la convocatoria: {model.scopeNote}</p> : null}
      <p className="mt-2 text-sm leading-relaxed">{model.audienceNote}</p>

      <h3 className="mt-8 font-serif text-xl">Cláusula jurídica de cierre</h3>
      <p className="mt-2 text-sm leading-relaxed">{model.legalClause}</p>

      <h3 className="mt-8 font-serif text-xl">Diligencia de constancia administrativa</h3>
      <p className="mt-3 text-sm font-semibold">Fecha y hora de emisión y congelación de datos</p>
      <p className="mt-2 text-sm leading-relaxed">{model.diligenceOpening}</p>
      <p className="mt-4 text-sm font-semibold">Registros de votos y censo auditados</p>
      <p className="mt-2 text-sm leading-relaxed">{model.diligenceCensus}</p>
      <p className="mt-2 text-sm leading-relaxed">{model.diligenceDuplicate}</p>
      <p className="mt-4 text-sm font-semibold">Código de integridad y verificación</p>
      <p className="mt-2 break-all font-mono text-xs leading-relaxed">{model.diligenceIntegrity}</p>
      <p className="mt-4 text-sm font-semibold">Declaración</p>
      <p className="mt-2 text-sm leading-relaxed">{model.diligenceDeclaration}</p>
      <p className="mt-4 text-xs text-[#3f3a34]">
        {model.integritySealed
          ? "El trámite está cerrado. Esta previsualización y el PDF reutilizan el código sellado en el cierre."
          : "El trámite sigue abierto. Este código es provisional y una descarga posterior calcula otro corte."}{" "}
        {model.institution}.
      </p>
    </article>
  );
}
