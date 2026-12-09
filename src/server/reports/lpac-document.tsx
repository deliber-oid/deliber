import { Circle, Document, Font, Line, Page, StyleSheet, Svg, Text, View } from "@react-pdf/renderer";
import { clusterColor } from "@/lib/cluster-profiles";
import type { ReportModel, ReportPoint, ReportStatement } from "@/server/reports/model";

Font.registerHyphenationCallback((word) => [word]);

const ink = "#1c1915";
const muted = "#3f3a34";

const styles = StyleSheet.create({
  page: {
    paddingTop: 78,
    paddingBottom: 58,
    paddingHorizontal: 54,
    fontFamily: "Times-Roman",
    fontSize: 10.5,
    lineHeight: 1.35,
    color: ink,
  },
  header: {
    position: "absolute",
    top: 28,
    left: 54,
    right: 54,
    borderBottomWidth: 0.8,
    borderBottomColor: ink,
    paddingBottom: 6,
  },
  headerTitle: { fontSize: 9, fontFamily: "Times-Bold" },
  headerMeta: { marginTop: 2, fontSize: 8, color: muted },
  footer: {
    position: "absolute",
    bottom: 26,
    left: 54,
    right: 54,
    borderTopWidth: 0.4,
    borderTopColor: ink,
    paddingTop: 6,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  footerText: { fontSize: 8, color: muted, width: "75%" },
  pageNumber: { fontSize: 8, color: ink },
  kicker: { fontSize: 9, fontFamily: "Times-Bold", marginBottom: 4 },
  docTitle: { fontSize: 16, fontFamily: "Times-Bold", marginBottom: 8 },
  section: { fontSize: 12, fontFamily: "Times-Bold", marginTop: 14, marginBottom: 6 },
  sub: { fontSize: 11, fontFamily: "Times-Bold", marginTop: 8, marginBottom: 4 },
  p: { marginBottom: 6 },
  note: { marginBottom: 6, fontFamily: "Times-Italic", color: muted },
  row: { flexDirection: "row", borderBottomWidth: 0.3, borderBottomColor: "#cfc6b8", paddingVertical: 3 },
  label: { width: 150, fontFamily: "Times-Bold" },
  value: { flex: 1 },
  block: { marginBottom: 8, paddingBottom: 4, borderBottomWidth: 0.3, borderBottomColor: "#cfc6b8" },
  statement: { fontFamily: "Times-Bold", marginBottom: 2 },
  chartCaption: { marginTop: 4, marginBottom: 6, fontSize: 9, color: muted },
  code: { fontFamily: "Courier", fontSize: 9, marginBottom: 6 },
});

function Header({ model }: { model: ReportModel }) {
  return (
    <View style={styles.header} fixed>
      <Text style={styles.headerTitle}>{model.institution}</Text>
      <Text style={styles.headerMeta}>Informe de retorno de consulta pública previa · art. 133.1 LPAC · {model.place}</Text>
    </View>
  );
}

function Footer({ model }: { model: ReportModel }) {
  return (
    <View style={styles.footer} fixed>
      <Text style={styles.footerText}>
        {model.institution}. Documento para el expediente. No sustituye la firma del instructor.
      </Text>
      <Text
        style={styles.pageNumber}
        fixed
        render={({ pageNumber, totalPages }) => `Página ${pageNumber} de ${totalPages}`}
      />
    </View>
  );
}

function MetaRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row} wrap={false}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

function Blocks({ items }: { items: ReportStatement[] }) {
  return (
    <>
      {items.map((item, index) => (
        <View key={`${index}-${item.content}`} style={styles.block} wrap={false}>
          <Text style={styles.statement}>{item.content}</Text>
          <Text>{item.detail}</Text>
          <Text>{item.groups}</Text>
          {item.note ? <Text style={styles.note}>Valoración técnica: {item.note}</Text> : null}
        </View>
      ))}
    </>
  );
}

function ScatterPlot({ points }: { points: ReportPoint[] }) {
  const width = 470;
  const height = 230;
  const pad = 16;
  const xs = points.map((point) => point.x);
  const ys = points.map((point) => point.y);
  let minX = Math.min(...xs);
  let maxX = Math.max(...xs);
  let minY = Math.min(...ys);
  let maxY = Math.max(...ys);
  if (maxX - minX < 1e-6) {
    minX -= 1;
    maxX += 1;
  }
  if (maxY - minY < 1e-6) {
    minY -= 1;
    maxY += 1;
  }
  const sx = (width - pad * 2) / (maxX - minX);
  const sy = (height - pad * 2) / (maxY - minY);
  const px = (value: number) => pad + (value - minX) * sx;
  const py = (value: number) => height - pad - (value - minY) * sy;

  return (
    <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <Line x1={pad} y1={height - pad} x2={width - pad} y2={height - pad} stroke={ink} strokeWidth={0.6} />
      <Line x1={pad} y1={pad} x2={pad} y2={height - pad} stroke={ink} strokeWidth={0.6} />
      {points.map((point, index) => (
        <Circle
          key={`${point.clusterId}-${index}`}
          cx={px(point.x)}
          cy={py(point.y)}
          r={3}
          fill={clusterColor(point.clusterId)}
        />
      ))}
    </Svg>
  );
}

export function LpacDocument({ model }: { model: ReportModel }) {
  return (
    <Document
      title={`Informe de retorno de consulta pública previa. ${model.title}`}
      author={model.institution}
      subject="Artículo 133.1 de la Ley 39/2015"
      language="es"
    >
      <Page size="A4" style={styles.page}>
        <Header model={model} />
        <Footer model={model} />

        <Text style={styles.kicker}>Informe oficial de retorno · artículo 133.1 LPAC</Text>
        <Text style={styles.docTitle}>{model.title}</Text>
        <Text style={styles.p}>{model.lead}</Text>
        <Text style={styles.note}>Generada el {model.generatedAt}. {model.signatureNote}</Text>

        <Text style={styles.section} minPresenceAhead={120}>
          Portada y datos del expediente
        </Text>
        <MetaRow label="Expediente" value={model.fileNumber} />
        <MetaRow label="Concejalía promotora" value={model.department} />
        <MetaRow label="Apertura oficial" value={model.officialOpen} />
        <MetaRow label="Cierre oficial" value={model.officialClose} />
        <MetaRow label="Estado del trámite" value={model.statusLabel} />
        <MetaRow label="Participación auditada" value={model.participationVolume} />
        <MetaRow label="Activación registrada" value={model.openedAt} />
        <MetaRow label="Cierre registrado" value={model.closedAt} />
        <MetaRow label="Sesiones disociadas" value={model.sessions} />
        <MetaRow label="Personas votantes" value={model.voters} />
        <MetaRow label="Votos observados" value={model.votes} />
        <MetaRow label="Afirmaciones aprobadas" value={model.approved} />
        <MetaRow label="Propuestas ciudadanas" value={model.proposals} />
        <MetaRow label="Compleción del cuestionario" value={model.completion} />
        <MetaRow label="Grupos de opinión" value={model.clusters} />
        <Text style={styles.p}>{model.completionNote}</Text>
        <Text style={styles.p}>{model.systemNote}</Text>
        <Text style={styles.p}>{model.analyticsNote} {model.variance}</Text>

        <Text style={styles.section} minPresenceAhead={100}>
          Problemas contrastados con la ciudadanía
        </Text>
        <Text style={styles.note}>Artículo 133.1.a de la Ley 39/2015. Se contrastan las afirmaciones del problema. El consenso transversal exige más del 65 % de apoyo en todos los grupos.</Text>
        {model.problemGap ? <Text style={styles.p}>{model.problemGap}</Text> : null}
        <Blocks items={model.problemStatements} />
        {model.problemRemainder.length > 0 ? (
          <>
            <Text style={styles.sub}>{model.problemRemainderLabel}</Text>
            <Blocks items={model.problemRemainder} />
          </>
        ) : null}
        <Text style={styles.p}>{model.unanimousNote}</Text>

        <Text style={styles.section} minPresenceAhead={100}>
          Urgencia y oportunidad regulatoria
        </Text>
        <Text style={styles.note}>Artículo 133.1.b de la Ley 39/2015.</Text>
        <Text style={styles.p}>{model.necessityFraming}</Text>
        {model.necessityGap ? <Text style={styles.p}>{model.necessityGap}</Text> : null}
        <Blocks items={model.necessityStatements} />

        <Text style={styles.section} minPresenceAhead={140}>
          Objetivos prioritarios frente a líneas rojas
        </Text>
        <Text style={styles.note}>Artículo 133.1.c de la Ley 39/2015. Los objetivos se leen junto a las tensiones entre grupos.</Text>
        <Text style={styles.sub}>Objetivos prioritarios</Text>
        {model.objectiveStatements.length === 0 ? (
          <Text style={styles.p}>No hay afirmaciones encuadradas como objetivos de la norma.</Text>
        ) : (
          <Blocks items={model.objectiveStatements} />
        )}
        <Text style={styles.sub}>Líneas rojas del conflicto</Text>
        <Text style={styles.p}>{model.conflictIntro}</Text>
        {model.conflictGap ? <Text style={styles.p}>{model.conflictGap}</Text> : null}
        <Blocks items={model.conflicts} />
        {model.points.length > 0 ? (
          <View wrap={false}>
            <Text style={styles.sub}>Plano de grupos de opinión</Text>
            <ScatterPlot points={model.points} />
            <Text style={styles.chartCaption}>
              Eje horizontal: primer componente. Eje vertical: segundo componente. Cada punto es una sesión votante. El color identifica el grupo. No es un mapa geográfico.
            </Text>
            {model.legend.map((item) => (
              <Text key={item.clusterId}>
                Grupo {item.clusterId} ({item.size} sesiones). {item.line}
              </Text>
            ))}
          </View>
        ) : null}

        <Text style={styles.section} minPresenceAhead={110}>
          Soluciones y alternativas con consenso transversal
        </Text>
        <Text style={styles.note}>Artículo 133.1.d de la Ley 39/2015. El consenso transversal es el apoyo superior al 65 % en todos los grupos de opinión.</Text>
        {model.agreementGap ? <Text style={styles.p}>{model.agreementGap}</Text> : null}
        <Text style={styles.sub}>Acuerdos puente</Text>
        {model.agreements.length === 0 ? <Text style={styles.p}>No constan.</Text> : <Blocks items={model.agreements} />}
        <Text style={styles.sub}>Otros consensos transversales</Text>
        {model.unclassifiedBridges.length === 0 ? (
          <Text style={styles.p}>No constan.</Text>
        ) : (
          <Blocks items={model.unclassifiedBridges} />
        )}

        <Text style={styles.section} minPresenceAhead={80}>
          Conclusiones de la ponencia técnica
        </Text>
        <Text style={styles.p}>{model.technicalConclusions}</Text>
        {model.conclusionsAddenda.map((line) => (
          <Text key={line} style={styles.p}>
            {`Añadido posterior al cierre: ${line}`}
          </Text>
        ))}
        {model.scopeNote ? <Text style={styles.p}>{`Alcance de la convocatoria: ${model.scopeNote}`}</Text> : null}
        <Text style={styles.p}>{model.audienceNote}</Text>

        <Text style={styles.section} minPresenceAhead={80}>
          Cláusula jurídica de cierre
        </Text>
        <Text style={styles.p}>{model.legalClause}</Text>
        <Text style={styles.p}>{model.closing}</Text>
        <Text style={styles.note}>{model.signatureNote}</Text>
      </Page>

      <Page size="A4" style={styles.page}>
        <Header model={model} />
        <Footer model={model} />
        <Text style={styles.kicker}>Cierre administrativo</Text>
        <Text style={styles.docTitle}>Diligencia de constancia administrativa</Text>
        <Text style={styles.sub}>Fecha y hora de emisión y congelación de datos</Text>
        <Text style={styles.p}>{model.diligenceOpening}</Text>
        <Text style={styles.sub}>Registros de votos y censo auditados</Text>
        <Text style={styles.p}>{model.diligenceCensus}</Text>
        <Text style={styles.p}>{model.diligenceDuplicate}</Text>
        <Text style={styles.sub}>Código de integridad y verificación</Text>
        <Text style={styles.code}>{model.diligenceIntegrity}</Text>
        <Text style={styles.note}>
          Resumen SHA-256 del corte congelado: expediente, marca de emisión, totales y cada voto exportable, en el mismo orden que el CSV. Una alteración posterior cambia el código.
        </Text>
        <Text style={styles.sub}>Declaración</Text>
        <Text style={styles.p}>{model.diligenceDeclaration}</Text>
        <Text style={styles.note}>{model.signatureNote}</Text>
      </Page>
    </Document>
  );
}
