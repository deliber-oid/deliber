import { DocumentReader } from "@/components/documents/document-reader";
import type { PriorBriefing } from "@/lib/prior-briefing";

export function ConsultationDossier({ briefing }: { briefing: PriorBriefing }) {
  const sections = briefing.dossier.filter((section) => section.text.length > 0);
  return (
    <section className="space-y-3" aria-labelledby="civic-dossier">
      <h2 id="civic-dossier" className="px-1 text-sm font-semibold">
        Ficha de la consulta
      </h2>
      {sections.length === 0 ? (
        <p className="tile px-5 py-4 text-sm text-muted-foreground">
          El ayuntamiento todavía no ha publicado el resumen, las medidas ni los puntos fuertes y débiles.
        </p>
      ) : (
        sections.map((section) => (
          <article key={section.key} className="tile px-5 py-4">
            <h3 className="text-sm font-semibold">{section.heading}</h3>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed">{section.text}</p>
          </article>
        ))
      )}
      <h2 className="px-1 pt-2 text-sm font-semibold">Documentos para consultar</h2>
      <DocumentReader documents={briefing.documents} />
    </section>
  );
}
