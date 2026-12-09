import { OwnProposals } from "@/components/deliberation/own-proposals";
import { ProposeStatementForm } from "@/components/deliberation/propose-statement-form";
import { ProvisionalAgreements } from "@/components/deliberation/provisional-agreements";

type CompletionPanelProps = {
  topicId: string;
  total: number;
};

export function CompletionPanel({ topicId, total }: CompletionPanelProps) {
  return (
    <section className="flex flex-col gap-3 pb-8">
      <div className="tile space-y-4 px-5 py-5">
        <div className="space-y-2">
          <h2 className="text-lg font-semibold tracking-tight">Proponer una perspectiva</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {total === 0
              ? "Esta consulta todavía no tiene afirmaciones publicadas."
              : `Has votado las ${total} afirmaciones disponibles.`}{" "}
            Si falta un matiz, puedes proponerlo en 140 caracteres. El texto pasará por un triaje
            técnico municipal antes de publicarse.
          </p>
        </div>
        <ProposeStatementForm topicId={topicId} />
      </div>
      <OwnProposals topicId={topicId} />
      <ProvisionalAgreements topicId={topicId} />
    </section>
  );
}
