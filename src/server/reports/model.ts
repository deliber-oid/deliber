export type ReportStatement = {
  content: string;
  detail: string;
  groups: string;
  note: string;
};

export type ReportPoint = {
  x: number;
  y: number;
  clusterId: number;
};

export type ReportLegend = {
  clusterId: number;
  size: number;
  line: string;
};

export type ReportModel = {
  institution: string;
  place: string;
  generatedAt: string;
  title: string;
  fileNumber: string;
  department: string;
  officialOpen: string;
  officialClose: string;
  participationVolume: string;
  statusLabel: string;
  openedAt: string;
  closedAt: string;
  lead: string;
  systemNote: string;
  sessions: string;
  voters: string;
  votes: string;
  approved: string;
  proposals: string;
  completion: string;
  completionNote: string;
  analyticsNote: string;
  clusters: string;
  variance: string;
  problemStatements: ReportStatement[];
  problemRemainder: ReportStatement[];
  problemRemainderLabel: string;
  problemGap: string | null;
  unanimousNote: string;
  necessityFraming: string;
  necessityStatements: ReportStatement[];
  necessityGap: string | null;
  objectiveStatements: ReportStatement[];
  conflictIntro: string;
  conflicts: ReportStatement[];
  conflictGap: string | null;
  points: ReportPoint[];
  legend: ReportLegend[];
  agreements: ReportStatement[];
  nearAgreements: ReportStatement[];
  unclassifiedBridges: ReportStatement[];
  agreementGap: string | null;
  technicalConclusions: string;
  conclusionsAddenda: string[];
  scopeNote: string;
  audienceNote: string;
  integritySealed: boolean;
  legalClause: string;
  closing: string;
  signatureNote: string;
  diligenceOpening: string;
  diligenceCensus: string;
  diligenceDuplicate: string;
  diligenceIntegrity: string;
  diligenceDeclaration: string;
};
