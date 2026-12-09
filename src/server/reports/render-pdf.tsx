import { renderToBuffer } from "@react-pdf/renderer";
import { LpacDocument } from "@/server/reports/lpac-document";
import type { ReportModel } from "@/server/reports/model";

export async function renderReportPdf(model: ReportModel): Promise<Uint8Array> {
  const buffer = await renderToBuffer(<LpacDocument model={model} />);
  return new Uint8Array(buffer);
}
