
export type FindingSeverity =
  | "critical"
  | "high"
  | "medium"
  | "low"
  | "info";

export type ScannerName =
  | "semgrep"
  | "gitleaks"
  | "npm-audit";

export type ScannerStatus =
  | "completed"
  | "failed"
  | "skipped";

export interface SecurityFinding {
  scanner: ScannerName;
  title: string;
  description: string;
  severity: FindingSeverity;
  ruleId: string;
  filePath: string | null;
  lineNumber: number | null;
  codeSnippet: string | null;
  recommendation: string | null;
  referenceUrl: string | null;
}

export interface ScannerInput {
  repositoryPath: string;
  owner: string;
  repo: string;
  commitSha: string;
}

export interface ScannerResult {
  scanner: ScannerName;
  status: ScannerStatus;
  findings: SecurityFinding[];
  error?: string;
  durationMs: number;
}

export interface ScanSummary {
  totalFindings: number;
  critical: number;
  high: number;
  medium: number;
  low: number;
  info: number;
}

export interface CompleteScanResult {
  repository: {
    owner: string;
    repo: string;
    commitSha: string;
  };
  scanners: ScannerResult[];
  summary: ScanSummary;
  status: "completed" | "partial" | "failed";
  startedAt: Date;
  completedAt: Date;
}
